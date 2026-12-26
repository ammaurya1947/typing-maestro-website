param(
  [Parameter(Mandatory=$true, Position=0)][string]$Version,
  [string]$Android = "",
  [string]$Windows = "",
  [string]$Mac = "",
  [string]$Notes = "Typing Maestro cross-platform release",
  [string]$Repo = "ammaurya1947/typing-maestro-website"
)

$assets = @()
$checksumLines = @()

foreach ($file in @($Android, $Windows, $Mac)) {
  if ($file -and (Test-Path $file)) {
    $assets += $file
    $hash = (Get-FileHash -Path $file -Algorithm SHA256).Hash.ToLower()
    $name = Split-Path $file -Leaf
    $checksumLines += "- ``$name``: ``$hash``"
  }
}

if ($assets.Count -eq 0) {
  Write-Error "Provide at least one valid build file (-Android, -Windows, or -Mac)."
  exit 1
}

$fullNotes = "$Notes`n`n### SHA-256 Checksums`n" + ($checksumLines -join "`n")

gh release view $Version -R $Repo *> $null
if ($LASTEXITCODE -eq 0) {
  gh release upload $Version @assets -R $Repo --clobber
  gh release edit $Version -R $Repo --notes $fullNotes
} else {
  gh release create $Version @assets -R $Repo --title "Typing Maestro $Version" --notes $fullNotes
}
