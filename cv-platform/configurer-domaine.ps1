<#
.RSYNOPSIS
Remplace le domaine placeholder votre-domaine.fr par ton vrai domaine.

.EXAMPLE
.\configurer-domaine.ps1 -Domain "cvexpress.fr"
#>
param(
  [Parameter(Mandatory = $true)]
  [string]$Domain
)

$Domain = $Domain.Trim().TrimStart('h','t','p','s',':','/').TrimEnd('/')
if ($Domain -notmatch '^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$' -or $Domain -match '\.\.') {
  throw "Domaine invalide : $Domain (ex. cvexpress.fr ou mon-cv.netlify.app)"
}

$root = $PSScriptRoot
$placeholder = 'votre-domaine.fr'
$files = @(Get-ChildItem -Recurse -File $root | Where-Object {
  $_.Extension -in '.html', '.xml', '.txt'
})
$utf8 = New-Object System.Text.UTF8Encoding($false)
$changed = 0
$total = 0

foreach ($file in $files) {
  $text = [System.IO.File]::ReadAllText($file.FullName, [System.Text.Encoding]::UTF8)
  $count = ([regex]::Matches($text, [regex]::Escape($placeholder))).Count
  if ($count -gt 0) {
    [System.IO.File]::WriteAllText($file.FullName, $text.Replace($placeholder, $Domain), $utf8)
    $changed++
    $total += $count
    Write-Host ("  {0} : {1} remplacement(s)" -f $file.FullName.Substring($root.Length + 1), $count)
  }
}

Write-Host "`nTerminé : $total remplacement(s) dans $changed fichier(s). Domaine : https://$Domain"
Write-Host "Pense à mettre SITE_URL=https://$Domain dans les variables d'environnement Netlify."
