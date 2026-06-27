$ErrorActionPreference = 'Stop'

$desktop = Join-Path $env:USERPROFILE 'Desktop'
$rootDir = Get-ChildItem -LiteralPath $desktop -Directory |
  Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'Template\Prosvic') } |
  Select-Object -First 1
$shipmentDir = Get-ChildItem -LiteralPath (Join-Path $rootDir.FullName 'Shipments\LCC\Prosvic') -Directory |
  Where-Object { $_.Name -like 'TDHLCC26329*' } |
  Select-Object -First 1
$stageName = -join ([char[]](0x5F85, 0x68C0, 0x67E5))
$path = Join-Path (Join-Path (Join-Path $shipmentDir.FullName 'Output') $stageName) 'ISF TDHLCC26329 staging.xls'

$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false
try {
  $wb = $excel.Workbooks.Open($path, $null, $true)
  Write-Output ('FILE=' + $path)
  foreach ($ws in $wb.Worksheets) {
    $state = switch ([int]$ws.Visible) {
      -1 { 'visible' }
      0 { 'hidden' }
      2 { 'very_hidden' }
      default { [string]$ws.Visible }
    }
    Write-Output ("SHEET={0}|{1}" -f $ws.Name, $state)
  }
  $isf = $wb.Worksheets.Item('ISF')
  foreach ($addr in @('C6','C7','C8','I8','A10','H10','A16','H25','C43','G43','C45','C46','C47','C48','C49')) {
    Write-Output ($addr + '=' + [string]$isf.Range($addr).Text)
  }
  $wb.Close($false)
}
finally {
  try { if ($wb) { $wb.Close($false) } } catch {}
  $excel.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
}
