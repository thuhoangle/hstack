-- Renders every custom block at build time: GitHub's Artifacts tab runs no JavaScript.

local function esc(s)
  return (s:gsub("&", "&amp;"):gsub("<", "&lt;"):gsub(">", "&gt;"):gsub('"', "&quot;"))
end

local function trim(s)
  return (s:gsub("^%s+", ""):gsub("%s+$", ""))
end

local TONES = { good = true, bad = true }

-- ```stats  : one card per line, `label | value | note | good|bad`
local function stats(block)
  local cards = {}
  for line in block.text:gmatch("[^\n]+") do
    local cells = {}
    for cell in (line .. "|"):gmatch("([^|]*)|") do
      cells[#cells + 1] = trim(cell)
    end
    if #cells < 2 then
      error("stats line needs at least `label | value`: " .. line)
    end
    local label, value, note, tone = cells[1], cells[2], cells[3], cells[4]
    local html = '<div class="stat"><b>' .. esc(value) .. "</b><span>" .. esc(label) .. "</span>"
    if note and note ~= "" then
      local cls = (tone and TONES[tone]) and (' class="' .. tone .. '"') or ""
      html = html .. "<em" .. cls .. ">" .. esc(note) .. "</em>"
    end
    cards[#cards + 1] = html .. "</div>"
  end
  return pandoc.RawBlock("html", '<div class="stats">' .. table.concat(cards) .. "</div>")
end

function CodeBlock(block)
  if block.classes:includes("stats") then
    return stats(block)
  end
end

-- > [!WARNING] Optional title
-- > body
local KINDS = { NOTE = "Note", TIP = "Tip", WARNING = "Warning", CAUTION = "Caution" }

function BlockQuote(quote)
  local first = quote.content[1]
  if not first or first.t ~= "Para" then return nil end
  local marker = first.content[1]
  local kind = marker and marker.t == "Str" and marker.text:match("^%[!(%u+)%]$")
  if not kind or not KINDS[kind] then return nil end

  local inlines = first.content
  inlines:remove(1)
  local title = pandoc.Inlines({})
  while #inlines > 0 and inlines[1].t ~= "SoftBreak" and inlines[1].t ~= "LineBreak" do
    title:insert(inlines:remove(1))
  end
  if #inlines > 0 then inlines:remove(1) end
  while #title > 0 and title[1].t == "Space" do title:remove(1) end
  if #title == 0 then title = pandoc.Inlines(KINDS[kind]) end

  local body = pandoc.Blocks({})
  if #inlines > 0 then body:insert(pandoc.Para(inlines)) end
  for i = 2, #quote.content do body:insert(quote.content[i]) end

  local heading = pandoc.Plain({ pandoc.Span(title, { class = "callout-title" }) })
  body:insert(1, heading)
  return pandoc.Div(body, { class = "callout " .. kind:lower() })
end

-- Tables scroll sideways in their own card instead of widening the page.
function Table(tbl)
  return pandoc.Div({ tbl }, { class = "table-wrap" })
end

-- [42]{.bar} or [42]{.bar .s2} : a 0-100 bar
function Span(span)
  if not span.classes:includes("bar") then return nil end
  local value = tonumber(pandoc.utils.stringify(span))
  if not value or value < 0 or value > 100 then
    error("[n]{.bar} needs a number from 0 to 100, got: " .. pandoc.utils.stringify(span))
  end
  local series = ""
  for _, c in ipairs(span.classes) do
    if c:match("^s%d$") then series = ' style="--c: var(--' .. c .. ')"' end
  end
  return pandoc.RawInline("html", string.format(
    '<span class="bar"%s role="img" aria-label="%s%%"><span style="width: %s%%"></span></span>',
    series, value, value))
end

-- No front-matter title: the first `# Heading` becomes the hero title.
function Pandoc(doc)
  local first = doc.blocks[1]
  if not doc.meta.title and first and first.t == "Header" and first.level == 1 then
    doc.meta.title = first.content
    doc.blocks:remove(1)
  end
  return doc
end
