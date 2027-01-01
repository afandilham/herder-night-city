# NIGHT CITY configuration validator. Read-only: never writes to any file.
# Windows PowerShell 5.1 compatible. Zero dependencies.
# Usage: powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1 [-SelfTest] [-Root <repo>]
param(
    [switch]$SelfTest,
    [string]$Root = ''
)

$ErrorActionPreference = 'Stop'

if (-not $Root) { $Root = Split-Path -Parent $PSScriptRoot }

# --- Expected palette (docs/DESIGN_SYSTEM.md, SPEC.md FR-001) ---
$script:ExpectedColors = [ordered]@{
    background        = '#0B0F14'
    canvas            = '#07090C'
    chrome            = '#0E141B'
    foreground        = '#E6EDF3'
    selection         = '#23405A'
    surface           = '#121A22'
    popover           = '#111922'
    raised            = '#18232E'
    hover             = '#1C2A36'
    selected          = '#22384A'
    border            = '#263542'
    input             = '#3A4E5E'
    muted             = '#9FB0BF'
    dim               = '#7C8E9D'
    accent            = '#FCE300'
    accent_foreground = '#0B0F14'
    solid             = '#FCE300'
    solid_foreground  = '#0B0F14'
    working           = '#00E5FF'
    blocked           = '#FF2E63'
    done              = '#2EE6A6'
    idle              = '#8A9BA8'
    unknown           = '#7C8E9D'
}
$script:ExpectedTop = [ordered]@{
    background = '#0B0F14'
    foreground = '#E6EDF3'
    selection  = '#23405A'
    cursor     = '#FCE300'
}
$script:ExpectedAnsi = @(
    '#0B0F14', '#FF3B5C', '#2EE6A6', '#FCE300', '#3D8BFF', '#FF3DCB', '#00E5FF', '#C9D6E0',
    '#6F8494', '#FF6B84', '#5CF2BF', '#FFF066', '#6FAEFF', '#FF7ADB', '#5CF0FF', '#F2F7FB'
)
$script:AllowedColorNames = @('background', 'canvas', 'chrome', 'surface', 'popover', 'raised', 'hover', 'selected', 'border', 'input', 'foreground', 'muted', 'dim', 'accent', 'accent_foreground', 'solid', 'solid_foreground', 'selection', 'working', 'blocked', 'done', 'idle', 'unknown')
$script:AllowedMods = @('spaces', 'agents', 'tabs', 'night-city-tabs', 'pane', 'toast', 'files', 'changes', 'sheet-side', 'token-usage')
$script:ForbiddenLayoutFields = @('titlebar', 'window_blur', 'shadow', 'corners', 'floating', 'options', 'link_handlers', 'terminal_menu', 'toast', 'veil')
$script:PaletteSet = @{}
foreach ($k in $script:ExpectedColors.Keys) { $script:PaletteSet[$script:ExpectedColors[$k].ToUpperInvariant()] = $true }
foreach ($k in $script:ExpectedAnsi) { $script:PaletteSet[$k.ToUpperInvariant()] = $true }

# --- Helpers ---

function Test-HexColor([string]$Value) {
    if ($null -eq $Value) { return $false }
    return [bool]($Value -match '^#[0-9a-fA-F]{6}$')
}

function Convert-HexToLuminance([string]$Hex) {
    $h = $Hex.TrimStart('#')
    $r = [Convert]::ToInt32($h.Substring(0, 2), 16) / 255.0
    $g = [Convert]::ToInt32($h.Substring(2, 2), 16) / 255.0
    $b = [Convert]::ToInt32($h.Substring(4, 2), 16) / 255.0
    $vals = @($r, $g, $b)
    $lin = @()
    foreach ($c in $vals) {
        if ($c -le 0.03928) { $lin += ($c / 12.92) } else { $lin += [Math]::Pow(($c + 0.055) / 1.055, 2.4) }
    }
    return 0.2126 * $lin[0] + 0.7152 * $lin[1] + 0.0722 * $lin[2]
}

function Get-ContrastRatio([string]$A, [string]$B) {
    $la = Convert-HexToLuminance $A
    $lb = Convert-HexToLuminance $B
    $hi = [Math]::Max($la, $lb)
    $lo = [Math]::Min($la, $lb)
    return [Math]::Round(($hi + 0.05) / ($lo + 0.05), 2)
}

function Read-JsonFile([string]$Path) {
    $raw = Get-Content -LiteralPath $Path -Raw -Encoding UTF8
    return ($raw | ConvertFrom-Json)
}

function Test-ThemeFile([string]$Path) {
    $errs = @()
    if (-not (Test-Path -LiteralPath $Path)) { return @("missing file") }
    try { $j = Read-JsonFile $Path } catch { return @("invalid JSON: $($_.Exception.Message)") }
    $names = @($j.PSObject.Properties.Name)
    foreach ($k in $script:ExpectedTop.Keys) {
        if ($names -notcontains $k) { $errs += "missing top-level '$k'"; continue }
        if (-not (Test-HexColor ([string]$j.$k))) { $errs += "'$k' is not #rrggbb: $($j.$k)" }
        elseif ($j.$k.ToUpperInvariant() -ne $script:ExpectedTop[$k]) { $errs += "'$k' = $($j.$k), expected $($script:ExpectedTop[$k])" }
    }
    if ($names -notcontains 'ansi') { $errs += "missing top-level 'ansi'" }
    else {
        $ansi = @($j.ansi)
        if ($ansi.Count -ne 16) { $errs += "ansi has $($ansi.Count) entries, expected 16" }
        else {
            for ($i = 0; $i -lt 16; $i++) {
                if (-not (Test-HexColor ([string]$ansi[$i]))) { $errs += "ansi[$i] is not #rrggbb: $($ansi[$i])" }
                elseif ($ansi[$i].ToUpperInvariant() -ne $script:ExpectedAnsi[$i]) { $errs += "ansi[$i] = $($ansi[$i]), expected $($script:ExpectedAnsi[$i])" }
            }
        }
    }
    if ($names -notcontains 'colors') { $errs += "missing top-level 'colors'" }
    else {
        $colors = $j.colors
        foreach ($p in $colors.PSObject.Properties) {
            if ($script:AllowedColorNames -notcontains $p.Name) { $errs += "unknown colors key '$($p.Name)'" }
            if (-not (Test-HexColor ([string]$p.Value))) { $errs += "colors.$($p.Name) is not #rrggbb: $($p.Value)" }
        }
        foreach ($k in $script:ExpectedColors.Keys) {
            $actual = [string]$colors.$k
            if (-not $actual) { $errs += "colors.$k missing" }
            elseif ($actual.ToUpperInvariant() -ne $script:ExpectedColors[$k]) { $errs += "colors.$k = $actual, expected $($script:ExpectedColors[$k])" }
        }
    }
    return $errs
}

function Test-OpenCodeThemeFile([string]$Path) {
    $errs = @()
    if (-not (Test-Path -LiteralPath $Path)) { return @("missing file") }
    try { $j = Read-JsonFile $Path } catch { return @("invalid JSON: $($_.Exception.Message)") }
    if ([string]$j.'$schema' -ne 'https://opencode.ai/theme.json') { $errs += "`$schema must be https://opencode.ai/theme.json" }
    if ($null -eq $j.base) { $errs += "missing base token tree" }
    else {
        foreach ($group in @('text', 'background', 'border', 'scrollbar', 'diff', 'syntax', 'markdown')) {
            if ($null -eq $j.base.PSObject.Properties[$group]) { $errs += "base.$group missing" }
        }
    }
    $modes = @($j.PSObject.Properties.Name | Where-Object { $_ -in @('light', 'dark') })
    if ($modes.Count -eq 0) { $errs += "needs at least one light/dark mode" }
    foreach ($m in $modes) {
        $hue = $j.$m.hue
        if ($null -eq $hue) { $errs += "$m.hue missing"; continue }
        foreach ($h in @('gray', 'red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple', 'accent', 'interactive', 'neutral')) {
            $prop = $hue.PSObject.Properties[$h]
            if ($null -eq $prop) { $errs += "$m.hue.$h missing" }
            elseif ($prop.Value -is [string]) {
                if ($prop.Value -notmatch '^\$hue\.(gray|red|orange|yellow|green|cyan|blue|purple)$') { $errs += "$m.hue.$h alias is invalid: $($prop.Value)" }
            } else {
                foreach ($step in @('100', '200', '300', '400', '500', '600', '700', '800', '900')) {
                    $sv = $hue.$h.PSObject.Properties[$step]
                    if ($null -eq $sv) { $errs += "$m.hue.$h.$step missing" }
                    elseif (-not (Test-HexColor ([string]$sv.Value))) { $errs += "$m.hue.$h.$step is not #rrggbb" }
                }
            }
        }
    }
    return $errs
}

function Get-AllObjectProperties($Obj) {
    if ($null -eq $Obj) { return }
    if ($Obj -is [System.Collections.IEnumerable] -and $Obj -isnot [string]) {
        foreach ($item in $Obj) { Get-AllObjectProperties $item }
        return
    }
    if ($Obj -isnot [System.Management.Automation.PSCustomObject]) { return }
    foreach ($p in $Obj.PSObject.Properties) {
        $p
        Get-AllObjectProperties $p.Value
    }
}

function Get-LayoutNodes($Node) {
    if ($null -eq $Node) { return }
    if ($Node -is [System.Collections.IEnumerable] -and $Node -isnot [string]) {
        foreach ($item in $Node) { Get-LayoutNodes $item }
        return
    }
    if ($Node -isnot [System.Management.Automation.PSCustomObject]) { return }
    $Node
    $childrenProp = $Node.PSObject.Properties['children']
    if ($childrenProp -and $childrenProp.Value) { Get-LayoutNodes $childrenProp.Value }
}

function Test-LayoutFile([string]$Path) {
    $errs = @()
    if (-not (Test-Path -LiteralPath $Path)) { return @("missing file") }
    $raw = Get-Content -LiteralPath $Path -Raw -Encoding UTF8
    try { $j = Read-JsonFile $Path } catch { return @("invalid JSON: $($_.Exception.Message)") }

    if ($raw -match '#[0-9a-fA-F]{3,8}\b') { $errs += "raw hex color found in layout (use theme color names)" }
    if ($raw -match 'night-city-herdr') { $errs += "repo path referenced in layout" }

    $nodes = @(Get-LayoutNodes $j)
    $ids = @()
    $mods = @()
    foreach ($n in $nodes) {
        $idProp = $n.PSObject.Properties['id']
        if ($idProp -and $idProp.Value) {
            if ($ids -contains $idProp.Value) { $errs += "duplicate node id '$($idProp.Value)'" } else { $ids += $idProp.Value }
        } else { $errs += "node without id" }
        $contentProp = $n.PSObject.Properties['content']
        if ($contentProp -and $contentProp.Value -and $contentProp.Value.PSObject.Properties['mod']) {
            $m = [string]$contentProp.Value.mod
            $mods += $m
            if ($script:AllowedMods -notcontains $m) { $errs += "mod '$m' is not in the allowed shipped list" }
        }
    }
    foreach ($req in @('root', 'sidebar', 'spaces', 'agents', 'work', 'tabs', 'terminal', 'panel', 'panel-body', 'files', 'changes', 'token-usage')) {
        if ($ids -notcontains $req) { $errs += "missing required node id '$req'" }
    }
    foreach ($prop in @(Get-AllObjectProperties $j)) {
        if ($script:ForbiddenLayoutFields -contains $prop.Name) { $errs += "forbidden layout field '$($prop.Name)' present" }
        if (@('color', 'background', 'hover', 'active') -contains $prop.Name -and $prop.Value -is [string]) {
            if ($prop.Name -eq 'active' -and $ids -contains $prop.Value) { continue }
            if ($script:AllowedColorNames -notcontains $prop.Value) { $errs += "layout color '$($prop.Value)' on '$($prop.Name)' is not a documented theme color name" }
        }
    }

    $root = $j
    if ([string]$root.title -ne 'NIGHT CITY') { $errs += "root title is '$($root.title)', expected 'NIGHT CITY'" }
    if ([string]$root.theme -ne 'night-city') { $errs += "root theme is '$($root.theme)', expected 'night-city'" }
    if ([string]$root.preview -ne 'layouts/night-city.svg') { $errs += "root preview is '$($root.preview)', expected 'layouts/night-city.svg'" }
    if ([string]$root.font -ne 'JetBrains Mono') { $errs += "root font is '$($root.font)', expected 'JetBrains Mono'" }
    if ([string]$root.ui_font -ne 'Geist') { $errs += "root ui_font is '$($root.ui_font)', expected 'Geist'" }
    if ($null -eq $root.font_size -or [double]$root.font_size -ne 14) { $errs += "root font_size is '$($root.font_size)', expected 14" }
    $previewPath = Join-Path (Split-Path -Parent $Path) 'night-city.svg'
    if (-not (Test-Path -LiteralPath $previewPath)) { $errs += "preview file night-city.svg missing next to layout" }

    $byId = @{}
    foreach ($n in $nodes) {
        $p = $n.PSObject.Properties['id']
        if ($p -and $p.Value) { $byId[[string]$p.Value] = $n }
    }
    if ($null -eq $root.divider -or [double]$root.divider.width -ne 1 -or [string]$root.divider.color -ne 'border') {
        $errs += "root divider (sidebar/work boundary) must be 1px border"
    } else {
        if ([string]$root.divider.hover -ne 'accent') { $errs += "root divider hover must be accent" }
        if ([string]$root.divider.active -ne 'accent') { $errs += "root divider active must be accent" }
    }
    if ($byId.ContainsKey('sidebar')) {
        $s = $byId['sidebar']
        if ([string]$s.type -ne 'column') { $errs += "sidebar type must be column" }
        if ([string]$s.background -ne 'chrome') { $errs += "sidebar background must be chrome" }
        if ($null -eq $s.size -or [double]$s.size.px -ne 264) { $errs += "sidebar size.px must be 264" }
        if ($null -eq $s.min -or [double]$s.min -ne 44) { $errs += "sidebar min must be 44" }
        if ($null -eq $s.max -or [double]$s.max -ne 420) { $errs += "sidebar max must be 420" }
        if ($null -eq $s.divider -or [double]$s.divider.width -ne 1 -or [string]$s.divider.color -ne 'border') { $errs += "sidebar divider must be 1px border" }
        if ($s.divider.hover -or $s.divider.active) { $errs += "sidebar column divider is the inner Spaces/Agents separator; hover/active belong on the root divider" }
        $sbChildren = @($s.children)
        if ($sbChildren.Count -ne 3) { $errs += "sidebar must have exactly spaces, agents, and sidebar-footer children" }
        $sp = $byId['spaces']; $ag = $byId['agents']; $sf = $byId['sidebar-footer']
        if ($sp -and ([double]$sp.size.weight -ne 1 -or [string]$sp.content.mod -ne 'spaces')) { $errs += "spaces block must be weight 1 with mod spaces" }
        if ($ag -and ([double]$ag.size.weight -ne 2 -or [string]$ag.content.mod -ne 'agents')) { $errs += "agents block must be weight 2 with mod agents" }
        if ($null -eq $sf -or [string]$sf.content.mod -ne 'sheet-side' -or [string]$sf.content.props.part -ne 'foot') { $errs += "sidebar-footer must use mod sheet-side part foot" }
    }
    if ($byId.ContainsKey('tabs')) {
        $t = $byId['tabs']
        if ([string]$t.content.mod -ne 'night-city-tabs') { $errs += "tabs block must use mod night-city-tabs" }
        if ([double]$t.size.px -ne 36) { $errs += "tabs block size.px must be 36" }
    }
    if ($byId.ContainsKey('panel')) {
        $p = $byId['panel']; $pb = $byId['panel-body']; $f = $byId['files']; $c = $byId['changes']
        if ([string]$p.type -ne 'column') { $errs += "panel type must be column" }
        if ($null -eq $pb -or [string]$pb.type -ne 'stack') { $errs += "panel-body must be a stack" }
        if ($null -eq $f -or [string]$f.content.mod -ne 'files') { $errs += "files block must use mod files" }
        if ($null -eq $c -or [string]$c.content.mod -ne 'changes') { $errs += "changes block must use mod changes" }
        $tu = $byId['token-usage']
        if ($null -eq $tu -or [string]$tu.content.mod -ne 'token-usage') { $errs += "token-usage block must use mod token-usage" }
        if ($null -ne $pb) {
            $pbKids = @($pb.children | ForEach-Object { $_.id })
            foreach ($need in @('files', 'changes', 'token-usage')) {
                if ($pbKids -notcontains $need) { $errs += "panel-body stack missing child '$need'" }
            }
        }
    }
    if ($byId.ContainsKey('terminal')) {
        $term = $byId['terminal']
        $c = $term.content
        if ([string]$c.tab -ne 'active') { $errs += "terminal block content.tab must be 'active'" }
        $pane = $c.pane
        if ($null -eq $pane) { $errs += "terminal block missing content.pane" }
        else {
            if ([double]$pane.gap -ne 6) { $errs += "pane.gap must be 6" }
            if ([double]$pane.radius -ne 6) { $errs += "pane.radius must be 6" }
            if ([string]$pane.background -ne 'background') { $errs += "pane.background must be 'background'" }
            if ([double]$pane.border.width -ne 1 -or [string]$pane.border.color -ne 'border') { $errs += "pane.border must be 1px border" }
            if ([double]$pane.focus.width -ne 1 -or [string]$pane.focus.color -ne 'accent') { $errs += "pane.focus must be 1px accent" }
            if ($null -eq $pane.header -or [string]$pane.header.content.mod -ne 'pane') { $errs += "pane.header.content.mod must be pane" }
            elseif ([double]$pane.header.height -ne 28 -or [string]$pane.header.position -ne 'top' -or [string]$pane.header.reveal -ne 'always') {
                $errs += "pane.header must be 28px, top, reveal always"
            }
        }
    }
    return $errs
}

function Test-SvgFile([string]$Path) {
    $errs = @()
    if (-not (Test-Path -LiteralPath $Path)) { return @("missing file") }
    $raw = Get-Content -LiteralPath $Path -Raw -Encoding UTF8
    try { $doc = New-Object System.Xml.XmlDocument; $doc.LoadXml($raw) } catch { return @("invalid XML: $($_.Exception.Message)") }
    if ($doc.DocumentElement.LocalName -ne 'svg') { $errs += "root element is not svg" }
    if (-not $doc.DocumentElement.GetAttribute('viewBox')) { $errs += "svg missing viewBox" }
    if ($doc.DocumentElement.GetAttribute('width') -notmatch '^\d+$' -or $doc.DocumentElement.GetAttribute('height') -notmatch '^\d+$') { $errs += "svg width/height must be px integers" }
    if ($raw -match '(?i)<\s*script') { $errs += "svg contains <script>" }
    if ($raw -match '(?i)javascript:') { $errs += "svg contains javascript:" }
    if ($raw -match '(?i)@font-face') { $errs += "svg contains embedded font rule" }
    if ($raw -match '(?i)<\s*foreignObject') { $errs += "svg contains foreignObject" }
    if ($raw -match '(?i)<\s*image') { $errs += "svg contains <image>" }
    if ($raw -match '(?i)<!ENTITY') { $errs += "svg contains ENTITY declaration" }
    if ($raw -match '(?i)(xlink:)?href\s*=\s*["''](?!#)') { $errs += "svg contains external or non-fragment href" }
    if ($raw -match '(?i)url\(\s*["'']?(https?:|//)') { $errs += "svg references external url()" }
    return $errs
}

function Find-UnknownPaletteHex([string]$Path) {
    $errs = @()
    if (-not (Test-Path -LiteralPath $Path)) { return @("missing file") }
    $raw = Get-Content -LiteralPath $Path -Raw -Encoding UTF8
    $matches = [regex]::Matches($raw, '#[0-9a-fA-F]{6}\b')
    foreach ($m in $matches) {
        $hex = $m.Value.ToUpperInvariant()
        if (-not $script:PaletteSet.ContainsKey($hex)) { $errs += "hex $hex is not a NIGHT CITY palette token" }
    }
    return $errs
}

function Test-SecretScan([string]$Path) {
    $errs = @()
    if (-not (Test-Path -LiteralPath $Path)) { return @("missing file") }
    $raw = Get-Content -LiteralPath $Path -Raw -Encoding UTF8
    if ($raw -match '(?i)["'']?(password|passwd|api[_-]?key|auth[_-]?token|secret)["'']?\s*[:=]\s*["''][^"'']+["'']') { $errs += "possible secret assignment" }
    if ($raw -match '(?i)(service|auth|account)\.json') { $errs += "reference to an OpenCode secret/data file" }
    return $errs
}

function Test-PowerShellSyntax([string]$Path) {
    $errs = @()
    if (-not (Test-Path -LiteralPath $Path)) { return @("missing file") }
    $tokens = $null
    $parseErrors = $null
    [void][System.Management.Automation.Language.Parser]::ParseFile($Path, [ref]$tokens, [ref]$parseErrors)
    foreach ($e in @($parseErrors)) { if ($e) { $errs += "parse error line $($e.Extent.StartLineNumber): $($e.Message)" } }
    return $errs
}

function Test-ProfileFile([string]$Path) {
    $errs = @()
    if (-not (Test-Path -LiteralPath $Path)) { return @("missing file") }
    $raw = Get-Content -LiteralPath $Path -Raw -Encoding UTF8
    if ($raw -notmatch 'function\s+global:prompt') { $errs += "missing global:prompt function" }
    foreach ($role in @('38;2;0;229;255', '38;2;252;227;0', '38;2;255;46;99')) {
        if (-not $raw.Contains($role)) { $errs += "missing ANSI role color $role" }
    }
    if ($raw -match '(?i)\bpwsh\b') { $errs += "references pwsh" }
    if ($raw.Contains('??') -or $raw.Contains('?.') -or $raw -match 'ForEach-Object\s+-Parallel') { $errs += "uses PowerShell 7-only syntax" }
    if ($raw -match '(?im)^\s*(using\s+namespace|#requires\s+-version\s+[67])') { $errs += "requires PowerShell 7" }
    $bytes = [System.IO.File]::ReadAllBytes($Path)
    foreach ($b in $bytes) { if ($b -gt 127) { $errs += "non-ASCII byte; keep 5.1 encoding-safe via [char] codes"; break } }
    return $errs
}

function Test-ContrastAndPrint {
    $errs = @()
    $pairs = @(
        @('foreground', 'background', 7.0, 16.27),
        @('foreground', 'surface', 7.0, 14.85),
        @('muted', 'surface', 4.5, 7.89),
        @('dim', 'surface', 4.5, 5.19),
        @('accent', 'background', 4.5, 14.76),
        @('accent_foreground', 'accent', 4.5, 14.76),
        @('working', 'surface', 4.5, 11.41),
        @('blocked', 'surface', 4.5, 4.87),
        @('done', 'surface', 4.5, 10.85),
        @('idle', 'surface', 4.5, 6.13)
    )
    foreach ($p in $pairs) {
        $ratio = Get-ContrastRatio $script:ExpectedColors[$p[0]] $script:ExpectedColors[$p[1]]
        [Console]::Out.WriteLine(("  contrast {0} on {1} = {2} (min {3}, design {4})" -f $p[0], $p[1], $ratio, $p[2], $p[3]))
        if ($ratio -lt [double]$p[2]) { $errs += "contrast $($p[0]) on $($p[1]) = $ratio below $($p[2])" }
        if ([Math]::Abs($ratio - [double]$p[3]) -gt 0.05) { $errs += "contrast $($p[0]) on $($p[1]) = $ratio differs from published $($p[3])" }
    }
    foreach ($i in 1, 4, 5, 6, 8) {
        $ratio = Get-ContrastRatio $script:ExpectedAnsi[$i] $script:ExpectedColors['background']
        [Console]::Out.WriteLine(("  contrast ansi{0} on background = {1} (min 4.5)" -f $i, $ratio))
        if ($ratio -lt 4.5) { $errs += "ansi$i contrast on background = $ratio below 4.5" }
    }
    return $errs
}

# --- Self test ---

function Invoke-SelfTest {
    $fail = @()
    $tmp = Join-Path $env:TEMP ("nc-validator-selftest-" + [guid]::NewGuid().ToString('N'))
    [void](New-Item -ItemType Directory -Path $tmp -Force)
    $defs = @(
        @{ Id = 'UT-02 hex'; Ok = ((Test-HexColor '#0B0F14') -and (Test-HexColor '#0b0f14') -and -not (Test-HexColor '#0B0F1') -and -not (Test-HexColor '0B0F14') -and -not (Test-HexColor '#0B0F14FF')) },
        @{ Id = 'UT-09 contrast formula'; Ok = ([Math]::Abs((Get-ContrastRatio '#E6EDF3' '#0B0F14') - 16.27) -le 0.05) }
    )
    foreach ($d in $defs) {
        if ($d.Ok) { Write-Host "PASS $($d.Id)" } else { Write-Host "FAIL $($d.Id)"; $fail += $d.Id }
    }

    $themeSrc = Join-Path $Root 'herdr\themes\night-city.json'
    $layoutSrc = Join-Path $Root 'herdr\layouts\night-city.json'
    $svgSrc = Join-Path $Root 'herdr\layouts\night-city.svg'

    function New-Fixture([string]$Dir, [string]$Name, [string]$Source, [scriptblock]$Mutate) {
        $text = Get-Content -LiteralPath $Source -Raw -Encoding UTF8
        if ($Mutate) { $text = & $Mutate $text }
        $p = Join-Path $Dir $Name
        [System.IO.File]::WriteAllText($p, $text, (New-Object System.Text.UTF8Encoding($false)))
        return $p
    }
    function Assert-Case([string]$Id, [bool]$ExpectPass, [string[]]$Errors) {
        $passed = $Errors.Count -eq 0
        if ($passed -eq $ExpectPass) { Write-Host "PASS $Id" }
        else { Write-Host "FAIL $Id (expected pass=$ExpectPass, errors: $($Errors -join '; '))"; $script:SelfTestFailures += $Id }
    }
    $script:SelfTestFailures = @()

    # Valid fixtures
    $okTheme = Join-Path $tmp 'theme-ok.json'
    Copy-Item -LiteralPath $themeSrc -Destination $okTheme
    Assert-Case 'theme valid' $true @(Test-ThemeFile $okTheme)

    # UT-01 malformed JSON
    $badJson = Join-Path $tmp 'bad.json'
    [System.IO.File]::WriteAllText($badJson, '{ not json', (New-Object System.Text.UTF8Encoding($false)))
    Assert-Case 'UT-01 malformed JSON' $false @(Test-ThemeFile $badJson)

    # UT-03 ANSI length
    $t15 = New-Fixture $tmp 'theme-ansi15.json' $themeSrc { param($t) $o = $t | ConvertFrom-Json; $o.ansi = @($o.ansi)[0..14]; ($o | ConvertTo-Json -Depth 8) }
    Assert-Case 'UT-03 ansi length 15' $false @(Test-ThemeFile $t15)

    # UT-04 unknown color name
    $tRing = New-Fixture $tmp 'theme-ring.json' $themeSrc { param($t) $t -replace '"unknown": "#7C8E9D"', '"unknown": "#7C8E9D", "ring": "#000000"' }
    Assert-Case 'UT-04 unknown colors key' $false @(Test-ThemeFile $tRing)

    # UT-02 hex in theme
    $tHex = New-Fixture $tmp 'theme-badhex.json' $themeSrc { param($t) $t -replace '"accent": "#FCE300"', '"accent": "#FCE30"' }
    Assert-Case 'UT-02 bad hex' $false @(Test-ThemeFile $tHex)

    # Layout valid + negatives (copied with the matching preview svg)
    $layoutDir = Join-Path $tmp 'layout'; [void](New-Item -ItemType Directory -Path $layoutDir -Force)
    Copy-Item -LiteralPath $svgSrc -Destination (Join-Path $layoutDir 'night-city.svg')
    $okLayout = Join-Path $layoutDir 'night-city.json'
    Copy-Item -LiteralPath $layoutSrc -Destination $okLayout
    Assert-Case 'layout valid' $true @(Test-LayoutFile $okLayout)

    $lMod = New-Fixture $layoutDir 'mod.json' $layoutSrc { param($t) $t -replace '"mod": "night-city-tabs"', '"mod": "foo"' }
    Assert-Case 'UT-05 unknown mod' $false @(Test-LayoutFile $lMod)
    $lDup = New-Fixture $layoutDir 'dup.json' $layoutSrc { param($t) $t -replace '"id": "agents"', '"id": "spaces"' }
    Assert-Case 'UT-05 duplicate id' $false @(Test-LayoutFile $lDup)
    $lSide = New-Fixture $layoutDir 'side.json' $layoutSrc { param($t) $t -replace '"id": "sidebar"', '"id": "side"' }
    Assert-Case 'UT-05 missing sidebar id' $false @(Test-LayoutFile $lSide)
    $lBlur = New-Fixture $layoutDir 'blur.json' $layoutSrc { param($t) $t -replace '"type": "row",', '"type": "row", "window_blur": true,' }
    Assert-Case 'UT-06 forbidden window_blur' $false @(Test-LayoutFile $lBlur)
    $lRawHex = New-Fixture $layoutDir 'rawhex.json' $layoutSrc { param($t) $t -replace '"background": "chrome"', '"background": "#0E141B"' }
    Assert-Case 'UT-06 raw hex color' $false @(Test-LayoutFile $lRawHex)
    $lTheme = New-Fixture $layoutDir 'theme.json' $layoutSrc { param($t) $t -replace '"theme": "night-city"', '"theme": "graphite"' }
    Assert-Case 'UT-07 wrong theme reference' $false @(Test-LayoutFile $lTheme)
    $lRootDiv = New-Fixture $layoutDir 'rootdiv.json' $layoutSrc { param($t) $t -replace '"divider": \{\s*"width": 1,\s*"color": "border",\s*"hover": "accent",\s*"active": "accent"\s*\}', '"divider": { "width": 1, "color": "border" }' }
    Assert-Case 'M2 root divider hover/active missing' $false @(Test-LayoutFile $lRootDiv)
    $lSideHover = New-Fixture $layoutDir 'sidehover.json' $layoutSrc { param($t) $t -replace '"divider": \{ "width": 1, "color": "border" \},', '"divider": { "width": 1, "color": "border", "hover": "accent" },' }
    Assert-Case 'M2 hover on sidebar inner divider' $false @(Test-LayoutFile $lSideHover)
    $lBadHover = New-Fixture $layoutDir 'badhover.json' $layoutSrc { param($t) $t -replace '"hover": "accent"', '"hover": "neon"' }
    Assert-Case 'invalid divider hover color' $false @(Test-LayoutFile $lBadHover)

    # UT-08 SVG safety
    Assert-Case 'UT-08 svg valid' $true @(Test-SvgFile $svgSrc)
    $svgScript = Join-Path $tmp 'script.svg'
    [System.IO.File]::WriteAllText($svgScript, ((Get-Content -LiteralPath $svgSrc -Raw) -replace '</svg>', '<script>alert(1)</script></svg>'), (New-Object System.Text.UTF8Encoding($false)))
    Assert-Case 'UT-08 svg script' $false @(Test-SvgFile $svgScript)
    $svgHref = Join-Path $tmp 'href.svg'
    [System.IO.File]::WriteAllText($svgHref, ((Get-Content -LiteralPath $svgSrc -Raw) -replace '<rect ', '<image href="https://example.com/x.png" /><rect '), (New-Object System.Text.UTF8Encoding($false)))
    Assert-Case 'UT-08 svg external image' $false @(Test-SvgFile $svgHref)
    $svgPal = Join-Path $tmp 'pal.svg'
    [System.IO.File]::WriteAllText($svgPal, ((Get-Content -LiteralPath $svgSrc -Raw) -replace '#07090C', '#123456'), (New-Object System.Text.UTF8Encoding($false)))
    Assert-Case 'UT-12 svg non-palette hex' $false @(Find-UnknownPaletteHex $svgPal)
    Assert-Case 'UT-12 svg palette ok' $true @(Find-UnknownPaletteHex $svgSrc)

    # OpenCode V2 theme (conditional artifact)
    $ocSrc = Join-Path $Root 'opencode\themes\night-city.json'
    if (Test-Path -LiteralPath $ocSrc) {
        $ocDir = Join-Path $tmp 'opencode'; [void](New-Item -ItemType Directory -Path $ocDir -Force)
        $ocOk = Join-Path $ocDir 'night-city.json'; Copy-Item -LiteralPath $ocSrc -Destination $ocOk
        Assert-Case 'OpenCode theme valid' $true @(Test-OpenCodeThemeFile $ocOk)
        Assert-Case 'OpenCode theme palette ok' $true @(Find-UnknownPaletteHex $ocOk)
        $ocBadMode = New-Fixture $ocDir 'bad-mode.json' $ocSrc { param($t) $o = $t | ConvertFrom-Json; $o.PSObject.Properties.Remove('dark'); ($o | ConvertTo-Json -Depth 20) }
        Assert-Case 'OpenCode theme missing mode' $false @(Test-OpenCodeThemeFile $ocBadMode)
        $ocBadHue = New-Fixture $ocDir 'bad-hue.json' $ocSrc { param($t) $t -replace '"yellow": \{\s*"100": "#FFF066",', '"yellow": { "100": "#GGGGGG",' }
        Assert-Case 'OpenCode theme bad hue' $false @(Test-OpenCodeThemeFile $ocBadHue)
        $ocBadPal = New-Fixture $ocDir 'bad-pal.json' $ocSrc { param($t) $t -replace '"base": "#E6EDF3"', '"base": "#123456"' }
        Assert-Case 'OpenCode theme non-palette hex' $false @(Find-UnknownPaletteHex $ocBadPal)
    }

    # PowerShell prompt (conditional artifact)
    $pfSrc = Join-Path $Root 'powershell\profile.ps1'
    if (Test-Path -LiteralPath $pfSrc) {
        $pfDir = Join-Path $tmp 'powershell'; [void](New-Item -ItemType Directory -Path $pfDir -Force)
        $pfOk = Join-Path $pfDir 'profile.ps1'; Copy-Item -LiteralPath $pfSrc -Destination $pfOk
        Assert-Case 'PS prompt valid' $true @(Test-ProfileFile $pfOk)
        $pfNoPrompt = New-Fixture $pfDir 'noprompt.ps1' $pfSrc { param($t) $t -replace 'function global:prompt', 'function local:render' }
        Assert-Case 'PS prompt missing function' $false @(Test-ProfileFile $pfNoPrompt)
        $pfBadColor = New-Fixture $pfDir 'badcolor.ps1' $pfSrc { param($t) $t -replace '38;2;0;229;255', '38;2;1;2;3' }
        Assert-Case 'PS prompt wrong cyan' $false @(Test-ProfileFile $pfBadColor)
        $pfPs7 = New-Fixture $pfDir 'ps7.ps1' $pfSrc { param($t) $t + "`n`$x = `$a ?? `$b" }
        Assert-Case 'PS prompt PS7 syntax' $false @(Test-ProfileFile $pfPs7)
    }

    # UT-10 secret scan
    $secret = Join-Path $tmp 'secret.txt'
    [System.IO.File]::WriteAllText($secret, 'password = "hunter2"', (New-Object System.Text.UTF8Encoding($false)))
    Assert-Case 'UT-10 secret pattern' $false @(Test-SecretScan $secret)
    Assert-Case 'UT-10 clean file' $true @(Test-SecretScan $themeSrc)

    # UT-11 UTF-8 readable
    $bytes = [System.IO.File]::ReadAllBytes($themeSrc)
    $bom = ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF)
    if (-not $bom) { Write-Host 'PASS UT-11 theme has no UTF-8 BOM' } else { Write-Host 'FAIL UT-11 theme has UTF-8 BOM'; $script:SelfTestFailures += 'UT-11' }

    # UT-09 published pairs
    $contrastErrs = @(Test-ContrastAndPrint)
    if ($contrastErrs.Count -eq 0) { Write-Host 'PASS UT-09 contrast table' } else { Write-Host ("FAIL UT-09 contrast table: " + ($contrastErrs -join '; ')); $script:SelfTestFailures += 'UT-09' }

    Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue
    $fail += $script:SelfTestFailures
    if ($fail.Count -gt 0) { Write-Host ("SELFTEST FAILED: " + ($fail -join ', ')); return 1 }
    Write-Host 'SELFTEST PASSED'
    return 0
}

if ($SelfTest) {
    $rc = Invoke-SelfTest
    exit $rc
}

# --- Main validation ---

$allErrors = @()
$artifacts = @(
    'herdr\themes\night-city.json',
    'herdr\layouts\night-city.json',
    'herdr\layouts\night-city.svg'
)
$checks = @{
    'herdr\themes\night-city.json' = @('theme')
    'herdr\layouts\night-city.json' = @('layout')
    'herdr\layouts\night-city.svg'  = @('svg', 'palette')
}

function Add-Result([string]$Label, [string[]]$Errors) {
    if ($Errors.Count -eq 0) { Write-Output "PASS $Label" }
    else { Write-Output "FAIL $Label"; foreach ($e in $Errors) { Write-Output "  - $e" }; $script:allErrors += $Errors }
}

Write-Output "NIGHT CITY validator - root: $Root"
foreach ($rel in $artifacts) {
    $path = Join-Path $Root $rel
    switch ($checks[$rel][0]) {
        'theme'  { Add-Result $rel @(Test-ThemeFile $path) }
        'layout' { Add-Result $rel @(Test-LayoutFile $path) }
        'svg'    { Add-Result $rel @(Test-SvgFile $path) }
    }
    Add-Result "$rel (palette)" @(Find-UnknownPaletteHex $path)
    Add-Result "$rel (secrets)" @(Test-SecretScan $path)
}

Write-Output 'Contrast checks:'
Add-Result 'contrast table' @(Test-ContrastAndPrint)

$optional = @(
    'opencode\themes\night-city.json',
    'starship\starship.toml',
    'powershell\profile.ps1'
)
foreach ($rel in $optional) {
    $path = Join-Path $Root $rel
    if (Test-Path -LiteralPath $path) {
        Add-Result "$rel (palette)" @(Find-UnknownPaletteHex $path)
        Add-Result "$rel (secrets)" @(Test-SecretScan $path)
        if ($rel -like '*.ps1') { Add-Result "$rel (PS 5.1 parse)" @(Test-PowerShellSyntax $path) }
        if ($rel -like 'opencode*') { Add-Result "$rel (OpenCode V2 theme)" @(Test-OpenCodeThemeFile $path) }
        if ($rel -like 'powershell*') { Add-Result "$rel (prompt contract)" @(Test-ProfileFile $path) }
    } else {
        Write-Output "SKIP $rel (not present)"
    }
}

$pluginFiles = @(
    'opencode\plugins\night-city-activity\activity.ts',
    'opencode\plugins\night-city-activity\tui.tsx',
    'opencode\plugins\night-city-activity\activity.test.ts'
)
foreach ($rel in $pluginFiles) {
    $path = Join-Path $Root $rel
    if (Test-Path -LiteralPath $path) { Add-Result "$rel (exists)" @() } else { Add-Result "$rel (exists)" @('missing file') }
    Add-Result "$rel (palette)" @(Find-UnknownPaletteHex $path)
    Add-Result "$rel (secrets)" @(Test-SecretScan $path)
}

$tuMod = Join-Path $Root 'herdr\mods\token-usage'
$tuErrs = @()
foreach ($rel in @('main.js', 'collect.js', 'mod.json', 'icon.svg')) {
    $path = Join-Path $tuMod $rel
    if (-not (Test-Path -LiteralPath $path)) { $tuErrs += "missing file $rel" } else {
        $tuErrs += @(Find-UnknownPaletteHex $path)
        $tuErrs += @(Test-SecretScan $path)
        if ($rel -like '*.svg') { $tuErrs += @(Test-SvgFile $path) }
    }
}
if (Test-Path -LiteralPath (Join-Path $tuMod 'mod.json')) {
    try {
        $mj = Read-JsonFile (Join-Path $tuMod 'mod.json')
        if (-not $mj.PSObject.Properties['place']) { $tuErrs += "mod.json missing 'place'" }
    } catch { $tuErrs += "mod.json invalid JSON: $($_.Exception.Message)" }
}
Add-Result 'herdr\mods\token-usage' $tuErrs

$tabsMod = Join-Path $Root 'herdr\mods\night-city-tabs'
$tabsErrs = @()
foreach ($rel in @('main.js', 'mod.json', 'win-min.svg', 'win-max.svg', 'win-close.svg', 'win-restore.svg')) {
    $path = Join-Path $tabsMod $rel
    if (-not (Test-Path -LiteralPath $path)) { $tabsErrs += "missing file $rel" } else {
        $tabsErrs += @(Find-UnknownPaletteHex $path)
        $tabsErrs += @(Test-SecretScan $path)
        if ($rel -like '*.svg') { $tabsErrs += @(Test-SvgFile $path) }
    }
}
if (Test-Path -LiteralPath (Join-Path $tabsMod 'mod.json')) {
    try {
        $mj = Read-JsonFile (Join-Path $tabsMod 'mod.json')
        if (-not $mj.PSObject.Properties['place']) { $tabsErrs += "mod.json missing 'place'" }
    } catch { $tabsErrs += "mod.json invalid JSON: $($_.Exception.Message)" }
}
Add-Result 'herdr\mods\night-city-tabs' $tabsErrs

if ($allErrors.Count -gt 0) {
    Write-Output (("VALIDATION FAILED: {0} error(s)" -f $allErrors.Count))
    exit 1
}
Write-Output 'VALIDATION PASSED'
exit 0
