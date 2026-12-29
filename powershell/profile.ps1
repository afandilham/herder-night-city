# NIGHT CITY prompt - Branch B (pure Windows PowerShell 5.1, no Starship).
# Idempotent: safe to dot-source more than once. No repo paths, no network, no background jobs.

$script:NightCityEsc = [char]27
$script:NightCityReset = "$($script:NightCityEsc)[0m"
$script:NightCityCyan = "$($script:NightCityEsc)[38;2;0;229;255m"
$script:NightCityYellow = "$($script:NightCityEsc)[38;2;252;227;0m"
$script:NightCityMagenta = "$($script:NightCityEsc)[38;2;255;46;99m"
$script:NightCityGlyph = [char]0x276F
$script:NightCityErrorGlyph = [char]0x2717

function global:prompt {
    $ok = $?
    $savedExit = $LASTEXITCODE
    $location = Get-Location
    $dir = $location.Path
    $homePath = $HOME
    if ($homePath) {
        if ($dir.Equals($homePath, [System.StringComparison]::OrdinalIgnoreCase)) {
            $dir = '~'
        } elseif ($dir.StartsWith($homePath + '\', [System.StringComparison]::OrdinalIgnoreCase) -or $dir.StartsWith($homePath + '/', [System.StringComparison]::OrdinalIgnoreCase)) {
            $dir = '~' + $dir.Substring($homePath.Length)
        }
    }

    $gitText = ''
    $gitColor = $script:NightCityYellow
    if ($location.Provider.Name -eq 'FileSystem' -and (Get-Command git -ErrorAction SilentlyContinue)) {
        $probe = $location.ProviderPath.TrimEnd('\', '/')
        $inRepo = $false
        while ($probe) {
            if (Test-Path -LiteralPath (Join-Path $probe '.git') -ErrorAction SilentlyContinue) { $inRepo = $true; break }
            $parent = Split-Path -Parent $probe
            if (-not $parent -or $parent -eq $probe) { break }
            $probe = $parent
        }
        if ($inRepo) {
            # One git call per render: branch name and working-tree state together.
            $statusLines = @(& git -C $location.ProviderPath status --porcelain=v2 --branch 2>$null)
            if ($LASTEXITCODE -eq 0) {
                $branch = $null
                $dirty = $false
                foreach ($statusLine in $statusLines) {
                    if ($statusLine -isnot [string]) { continue }
                    if ($statusLine.StartsWith('# branch.head ')) {
                        $branch = $statusLine.Substring(14).Trim()
                    } elseif (-not $statusLine.StartsWith('#')) {
                        $dirty = $true
                    }
                }
                if ($branch) {
                    if ($branch -eq '(detached)') { $branch = 'HEAD' }
                    if ($dirty) {
                        $gitText = $branch + '*'
                        $gitColor = $script:NightCityMagenta
                    } else {
                        $gitText = $branch
                        $gitColor = $script:NightCityYellow
                    }
                }
            }
        }
    }

    $line1 = "$($script:NightCityCyan)$dir$($script:NightCityReset)"
    if ($gitText) { $line1 += " $gitColor$gitText$($script:NightCityReset)" }
    $line2 = ""
    if (-not $ok) { $line2 += "$($script:NightCityMagenta)$($script:NightCityErrorGlyph)$($script:NightCityReset) " }
    $line2 += "$($script:NightCityYellow)$($script:NightCityGlyph)$($script:NightCityReset) "

    $global:LASTEXITCODE = $savedExit
    return "$line1`n$line2"
}
