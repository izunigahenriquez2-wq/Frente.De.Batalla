/// @description PVFX Foundry drop-in importer for GameMaker (CC0 1.0).
///
/// Loads any PVFX Foundry `manifest.json` + `sprite-sheet.png` (grid or packed,
/// lit or strict, including colour variants) at runtime from Included Files
/// (`datafiles/`) into a native GameMaker sprite with exact Foundry pivot origin
/// and frame rate, OR draws frames directly from a single loaded sheet sprite.
///
/// Quick start:
///   1. Copy any Foundry effect folder (e.g. `effects/bullets/smart-bomb-wave/lit/packed/`)
///      into your project's `datafiles/` directory.
///   2. Add this file as a Script asset in GameMaker.
///   3. In a Create event (ensure GPU texfilter is disabled for crisp pixels):
///        gpu_set_texfilter(false);
///        fx = pvfx_load_sprite("vfx/smart-bomb-wave/manifest.json");
///        sprite_index = fx.sprite;
///   4. When done, free the dynamically created sprite:
///        pvfx_free_sprite(fx);

/// @function pvfx_load_manifest(manifest_path)
/// @description Parse and validate a PVFX Foundry `pvfx.fx.export-manifest/1` JSON file.
/// @param {String} manifest_path Path to manifest.json (relative to working_directory / datafiles)
/// @returns {Struct|Undefined} Parsed PVFX descriptor struct, or undefined on failure
function pvfx_load_manifest(manifest_path) {
    if (!file_exists(manifest_path)) {
        show_debug_message("PVFX: manifest not found: " + string(manifest_path));
        return undefined;
    }

    var buf = buffer_load(manifest_path);
    var raw = buffer_read(buf, buffer_text);
    buffer_delete(buf);

    var data = json_parse(raw);
    if (!is_struct(data) || !variable_struct_exists(data, "schema") || data.schema != "pvfx.fx.export-manifest/1") {
        show_debug_message("PVFX: invalid schema in " + string(manifest_path));
        return undefined;
    }

    var frames = data.frames;
    if (!is_array(frames) || array_length(frames) == 0) {
        show_debug_message("PVFX: manifest has no frames: " + string(manifest_path));
        return undefined;
    }

    var dir = filename_path(manifest_path);
    var src_w = data.source_size[0];
    var src_h = data.source_size[1];
    var piv_x = array_length(data.pivot) >= 2 ? data.pivot[0] : (src_w * 0.5);
    var piv_y = array_length(data.pivot) >= 2 ? data.pivot[1] : (src_h * 0.5);

    var first_dur = frames[0].duration;
    var frame_ms = max(1, first_dur.numerator_ms / max(1, first_dur.denominator));
    var fps_val = 1000.0 / frame_ms;

    var total_ms = 0;
    var count = array_length(frames);
    for (var i = 0; i < count; i++) {
        var d = frames[i].duration;
        total_ms += d.numerator_ms / max(1, d.denominator);
    }

    return {
        program: variable_struct_exists(data, "program") ? data.program : "pvfx",
        tier: variable_struct_exists(data, "tier") ? data.tier : "lit",
        loop: (variable_struct_exists(data, "loop_mode") && data.loop_mode == "loop"),
        source_w: src_w,
        source_h: src_h,
        pivot_x: piv_x,
        pivot_y: piv_y,
        frame_ms: frame_ms,
        fps: fps_val,
        total_ms: total_ms,
        frame_count: count,
        frames: frames,
        sheet_path: dir + frames[0].sheet.image,
    };
}

/// @function pvfx_load_sprite(manifest_path)
/// @description Build a native GameMaker sprite from any Foundry grid or packed sheet.
///              Preserves exact canvas size, trimmed offsets, blank frames, pivot, and FPS.
/// @param {String} manifest_path Path to manifest.json in Included Files
/// @returns {Struct|Undefined} Struct `{ sprite, manifest, loop, fps, total_ms }`
function pvfx_load_sprite(manifest_path) {
    var info = pvfx_load_manifest(manifest_path);
    if (is_undefined(info)) {
        return undefined;
    }
    if (!file_exists(info.sheet_path)) {
        show_debug_message("PVFX: sheet image not found: " + string(info.sheet_path));
        return undefined;
    }

    var sheet_spr = sprite_add(info.sheet_path, 1, false, false, 0, 0);
    if (sheet_spr == -1) {
        show_debug_message("PVFX: failed loading sheet image: " + string(info.sheet_path));
        return undefined;
    }

    var src_w = info.source_w;
    var src_h = info.source_h;
    var surf = surface_create(src_w, src_h);
    var out_spr = -1;

    var prev_filter = gpu_get_texfilter();
    gpu_set_texfilter(false);

    for (var i = 0; i < info.frame_count; i++) {
        var entry = info.frames[i];
        var rect = entry.sheet;
        var scale = max(1, rect.scale);

        surface_set_target(surf);
        draw_clear_alpha(c_black, 0);

        var is_empty = (!variable_struct_exists(entry, "visible_bounds") || is_undefined(entry.visible_bounds));
        if (!is_empty) {
            var dst_x = 0;
            var dst_y = 0;
            if (variable_struct_exists(entry, "trim_bounds") && is_array(entry.trim_bounds)) {
                if (rect.width < src_w * scale || rect.height < src_h * scale) {
                    dst_x = entry.trim_bounds[0];
                    dst_y = entry.trim_bounds[1];
                }
            }
            draw_sprite_part(sheet_spr, 0, rect.x, rect.y, rect.width, rect.height, dst_x, dst_y);
        }
        surface_reset_target();

        if (out_spr == -1) {
            out_spr = sprite_create_from_surface(
                surf, 0, 0, src_w, src_h, false, false,
                round(info.pivot_x), round(info.pivot_y)
            );
        } else {
            sprite_add_from_surface(out_spr, surf, 0, 0, src_w, src_h, false, false);
        }
    }

    gpu_set_texfilter(prev_filter);
    surface_free(surf);
    sprite_delete(sheet_spr);

    if (out_spr != -1) {
        sprite_set_speed(out_spr, info.fps, spritespeed_framespersecond);
    }

    return {
        sprite: out_spr,
        manifest: info,
        loop: info.loop,
        fps: info.fps,
        total_ms: info.total_ms,
    };
}

/// @function pvfx_free_sprite(handle)
/// @description Free a sprite created by `pvfx_load_sprite`.
function pvfx_free_sprite(handle) {
    if (is_struct(handle) && variable_struct_exists(handle, "sprite") && sprite_exists(handle.sprite)) {
        sprite_delete(handle.sprite);
        handle.sprite = -1;
    }
}

/// @function pvfx_draw_frame(manifest, sheet_sprite, frame_index, x, y, [xscale], [yscale], [col], [alpha])
/// @description Draw one frame directly from an already-loaded sheet sprite without creating surfaces.
///              Supports both grid and packed sheets with exact Foundry pivot alignment.
function pvfx_draw_frame(manifest, sheet_sprite, frame_index, draw_x, draw_y, xscale = 1, yscale = 1, col = c_white, alpha = 1) {
    if (is_undefined(manifest) || manifest.frame_count <= 0) return;

    var idx = floor(frame_index);
    if (manifest.loop) {
        idx = ((idx mod manifest.frame_count) + manifest.frame_count) mod manifest.frame_count;
    } else if (idx < 0 || idx >= manifest.frame_count) {
        return;
    }

    var entry = manifest.frames[idx];
    if (!variable_struct_exists(entry, "visible_bounds") || is_undefined(entry.visible_bounds)) {
        return;
    }

    var rect = entry.sheet;
    var piv_x = manifest.pivot_x;
    var piv_y = manifest.pivot_y;
    if (variable_struct_exists(entry, "trimmed_pivot") && is_array(entry.trimmed_pivot) &&
        (rect.width < manifest.source_w || rect.height < manifest.source_h)) {
        piv_x = entry.trimmed_pivot[0];
        piv_y = entry.trimmed_pivot[1];
    }

    draw_sprite_part_ext(
        sheet_sprite, 0,
        rect.x, rect.y, rect.width, rect.height,
        draw_x - piv_x * xscale,
        draw_y - piv_y * yscale,
        xscale, yscale, col, alpha
    );
}
