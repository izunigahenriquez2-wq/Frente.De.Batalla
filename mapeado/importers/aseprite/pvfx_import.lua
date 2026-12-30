-- PVFX Foundry drop-in importer for Aseprite (CC0 1.0).
--
-- Converts any PVFX Foundry `manifest.json` + `sprite-sheet.png` (grid or packed,
-- lit or strict, including colour variants) into an editable multi-frame Aseprite
-- sprite with exact canvas size, trimmed-frame restoration, blank frames, exact
-- per-frame hold durations, and a loop/one-shot animation tag.
--
-- Quick start:
--   1. In Aseprite, open File -> Scripts -> Open Scripts Folder.
--   2. Copy `pvfx_import.lua` into that folder and run File -> Scripts -> Rescan Scripts Folder.
--   3. Run File -> Scripts -> pvfx_import and choose any Foundry `manifest.json`.
--   4. Edit, recolour, or export as `.aseprite` / `.gif` directly in Aseprite.

local EXPECTED_SCHEMA = "pvfx.fx.export-manifest/1"

-- Minimal pure-Lua JSON decoder fallback for Aseprite builds without global `json`.
local function parse_json_fallback(str)
  local pos = 1
  local len = #str

  local function skip_ws()
    while pos <= len do
      local b = string.byte(str, pos)
      if b == 32 or b == 9 or b == 10 or b == 13 then
        pos = pos + 1
      else
        break
      end
    end
  end

  local parse_value

  local function parse_string()
    pos = pos + 1 -- skip opening quote
    local out = {}
    while pos <= len do
      local c = string.sub(str, pos, pos)
      if c == '"' then
        pos = pos + 1
        return table.concat(out)
      elseif c == "\\" then
        pos = pos + 1
        local esc = string.sub(str, pos, pos)
        if esc == '"' or esc == "\\" or esc == "/" then
          out[#out + 1] = esc
        elseif esc == "b" then out[#out + 1] = "\b"
        elseif esc == "f" then out[#out + 1] = "\f"
        elseif esc == "n" then out[#out + 1] = "\n"
        elseif esc == "r" then out[#out + 1] = "\r"
        elseif esc == "t" then out[#out + 1] = "\t"
        elseif esc == "u" then
          local hex = string.sub(str, pos + 1, pos + 4)
          local code = tonumber(hex, 16) or 32
          out[#out + 1] = code < 128 and string.char(code) or "?"
          pos = pos + 4
        else
          out[#out + 1] = esc
        end
        pos = pos + 1
      else
        out[#out + 1] = c
        pos = pos + 1
      end
    end
    error("PVFX: unterminated JSON string")
  end

  local function parse_number()
    local start = pos
    while pos <= len do
      local c = string.sub(str, pos, pos)
      if string.find(c, "[0-9eE%+%-%.]") then
        pos = pos + 1
      else
        break
      end
    end
    return tonumber(string.sub(str, start, pos - 1))
  end

  local function parse_array()
    pos = pos + 1 -- skip '['
    local arr = {}
    skip_ws()
    if string.sub(str, pos, pos) == "]" then
      pos = pos + 1
      return arr
    end
    while pos <= len do
      arr[#arr + 1] = parse_value()
      skip_ws()
      local c = string.sub(str, pos, pos)
      if c == "]" then
        pos = pos + 1
        return arr
      elseif c == "," then
        pos = pos + 1
      else
        error("PVFX: expected ',' or ']' in JSON array at " .. tostring(pos))
      end
    end
    error("PVFX: unterminated JSON array")
  end

  local function parse_object()
    pos = pos + 1 -- skip '{'
    local obj = {}
    skip_ws()
    if string.sub(str, pos, pos) == "}" then
      pos = pos + 1
      return obj
    end
    while pos <= len do
      skip_ws()
      local key = parse_string()
      skip_ws()
      if string.sub(str, pos, pos) ~= ":" then
        error("PVFX: expected ':' after key at " .. tostring(pos))
      end
      pos = pos + 1
      obj[key] = parse_value()
      skip_ws()
      local c = string.sub(str, pos, pos)
      if c == "}" then
        pos = pos + 1
        return obj
      elseif c == "," then
        pos = pos + 1
      else
        error("PVFX: expected ',' or '}' in JSON object at " .. tostring(pos))
      end
    end
    error("PVFX: unterminated JSON object")
  end

  parse_value = function()
    skip_ws()
    local c = string.sub(str, pos, pos)
    if c == '"' then return parse_string()
    elseif c == "{" then return parse_object()
    elseif c == "[" then return parse_array()
    elseif c == "t" then pos = pos + 4; return true
    elseif c == "f" then pos = pos + 5; return false
    elseif c == "n" then pos = pos + 4; return nil
    else return parse_number()
    end
  end

  return parse_value()
end

local function decode_json(raw)
  if json and type(json.decode) == "function" then
    return json.decode(raw)
  end
  return parse_json_fallback(raw)
end

local function dirname(path)
  return (path:gsub("[/\\][^/\\]+$", ""))
end

local function join_path(dir, name)
  local sep = package.config:sub(1, 1)
  if dir:sub(-1) == "/" or dir:sub(-1) == "\\" then
    return dir .. name
  end
  return dir .. sep .. name
end

local function import_manifest(manifest_path)
  local fh, err = io.open(manifest_path, "rb")
  if not fh then
    app.alert("PVFX: Could not open manifest: " .. tostring(err))
    return
  end
  local raw = fh:read("*a")
  fh:close()

  local ok, data = pcall(decode_json, raw)
  if not ok or type(data) ~= "table" or data.schema ~= EXPECTED_SCHEMA then
    app.alert("PVFX: Not a valid " .. EXPECTED_SCHEMA .. " file.")
    return
  end

  local frames = data.frames
  if type(frames) ~= "table" or #frames == 0 then
    app.alert("PVFX: Manifest contains no frames.")
    return
  end

  local src_w = math.floor(tonumber(data.source_size[1]) or 64)
  local src_h = math.floor(tonumber(data.source_size[2]) or 64)
  local pivot_x = math.floor(tonumber(data.pivot and data.pivot[1]) or (src_w / 2))
  local pivot_y = math.floor(tonumber(data.pivot and data.pivot[2]) or (src_h / 2))
  local sheet_name = frames[1].sheet.image or "sprite-sheet.png"
  local sheet_path = join_path(dirname(manifest_path), sheet_name)

  local sheet_img = Image{ fromFile = sheet_path }
  if not sheet_img then
    app.alert("PVFX: Could not load sprite sheet: " .. sheet_path)
    return
  end

  local effect_name = tostring(data.program or "pvfx_effect"):gsub("^.+/", "")
  local tier = tostring(data.tier or "lit")
  local sprite = Sprite(src_w, src_h, ColorMode.RGB)
  sprite.filename = effect_name .. "-" .. tier .. ".aseprite"

  app.transaction(function()
    local layer = sprite.layers[1]
    layer.name = effect_name

    for i = 1, #frames do
      local entry = frames[i]
      local fr = (i == 1) and sprite.frames[1] or sprite:newEmptyFrame()

      local dur = entry.duration or { numerator_ms = 60, denominator = 1 }
      local num = tonumber(dur.numerator_ms) or 60
      local den = math.max(1, tonumber(dur.denominator) or 1)
      fr.duration = (num / den) / 1000.0

      local is_empty = (entry.visible_bounds == nil)
      if not is_empty then
        local rect = entry.sheet
        local sx = math.floor(tonumber(rect.x) or 0)
        local sy = math.floor(tonumber(rect.y) or 0)
        local sw = math.floor(tonumber(rect.width) or src_w)
        local sh = math.floor(tonumber(rect.height) or src_h)
        local scale = math.max(1, tonumber(rect.scale) or 1)

        local dst_x = 0
        local dst_y = 0
        if type(entry.trim_bounds) == "table" and (sw < src_w * scale or sh < src_h * scale) then
          dst_x = math.floor((tonumber(entry.trim_bounds[1]) or 0) * scale)
          dst_y = math.floor((tonumber(entry.trim_bounds[2]) or 0) * scale)
        end

        local cel_img = Image(sw, sh, ColorMode.RGB)
        cel_img:drawImage(sheet_img, Point(-sx, -sy))
        sprite:newCel(layer, fr, cel_img, Point(dst_x, dst_y))
      end
    end

    -- Tag the full animation range with loop metadata and mark the Foundry pivot as a slice.
    local tag = sprite:newTag(1, #frames)
    tag.name = effect_name .. ((data.loop_mode == "loop") and " (loop)" or " (one-shot)")

    local pivot_slice = sprite:newSlice(Rectangle(0, 0, src_w, src_h))
    pivot_slice.name = "pvfx_bounds"
    pivot_slice.pivot = Point(pivot_x, pivot_y)
  end)

  app.activeSprite = sprite
  app.refresh()
  app.alert(string.format(
    "PVFX: Imported '%s' (%s): %d frames, %dx%d px, pivot [%d, %d].",
    effect_name, tier, #frames, src_w, src_h, pivot_x, pivot_y
  ))
end

-- Entry point (only invoke interactive dialog when running inside Aseprite).
if app and Dialog then
  local dlg = Dialog("Import PVFX Foundry Effect")
  dlg:file{
    id = "manifest",
    label = "manifest.json",
    title = "Select PVFX Foundry manifest.json",
    open = true,
    filetypes = { "json" },
  }
  dlg:button{ id = "ok", text = "Import", focus = true }
  dlg:button{ id = "cancel", text = "Cancel" }
  dlg:show()

  if dlg.data.ok and dlg.data.manifest and dlg.data.manifest ~= "" then
    import_manifest(dlg.data.manifest)
  end
end
