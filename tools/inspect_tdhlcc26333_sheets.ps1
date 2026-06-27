$ErrorActionPreference = 'Stop'

$desktop = Join-Path $env:USERPROFILE 'Desktop'
$rootDir = Get-ChildItem -LiteralPath $desktop -Directory |
  Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'Template\Prosvic') } |
  Select-Object -First 1
$shipmentDir = Get-ChildItem -LiteralPath (Join-Path $rootDir.FullName 'Shipments\LCC\Prosvic') -Directory |
  Where-Object { $_.Name -like 'TDHLCC26333*' } |
  Select-Object -First 1
$stageName = -join ([char[]](0x5F85, 0x68C0, 0x67E5))
$path = Join-Path (Join-Path (Join-Path $shipmentDir.FullName 'Output') $stageName) 'CIPL TDHLCC26333 staging.xls'

$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false
try {
  $wb = $excel.Workbooks.Open($path)
  foreach ($ws in $wb.Worksheets) {
    $state = switch ([int]$ws.Visible) {
      -1 { 'visible' }
      0 { 'hidden' }
      2 { 'very_hidden' }
      default { [string]$ws.Visible }
    }
    Write-Output ("{0}={1}" -f $ws.Name, $state)
  }
  $wb.Close($false)
}
finally {
  try { if ($wb) { $wb.Close($false) } } catch {}
  $excel.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
}
