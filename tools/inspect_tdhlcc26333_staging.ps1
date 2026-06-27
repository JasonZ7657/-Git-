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
  $ci = $wb.Worksheets.Item('CI')
  foreach ($r in @(27, 29, 31, 33, 35, 41, 44)) {
    $vals = @()
    foreach ($c in @(1,2,7,8,10,11,12,13,14)) {
      $cell = $ci.Cells.Item($r, $c)
      $vals += ("{0}:{1}|text={2}|fmt={3}" -f $c, $cell.Value2, $cell.Text, $cell.NumberFormat)
    }
    Write-Output ("R{0} {1}" -f $r, ($vals -join ' ; '))
  }
  Write-Output ("PI_ORDER_M7=" + [string]$ci.Range('M7').Text)
  $pl5 = $wb.Worksheets.Item('PL5')
  Write-Output ("PL5_B16=" + [string]$pl5.Range('B16').Text)
  Write-Output ("PL5_B17=" + [string]$pl5.Range('B17').Text)
  Write-Output ("PL5_CONTAINER_B=" + [string]$pl5.Cells.Item(42, 2).Text)
  for ($r = 43; $r -le 52; $r++) {
    for ($c = 1; $c -le 8; $c++) {
      $txt = [string]$pl5.Cells.Item($r, $c).Text
      if ($txt -like '*OUT *') {
        Write-Output ("PL5_OUT=" + $txt)
        Write-Output ("PL5_OUT_VALUE=" + [string]$pl5.Cells.Item($r, $c).Value2)
        Write-Output ("PL5_OUT_ADDR=R$r C$c")
        Write-Output ("PL5_OUT_MERGE=" + [string]$pl5.Cells.Item($r, $c).MergeArea.Address($false, $false))
        Write-Output ("PL5_OUT_FONT_SIZE=" + [string]$pl5.Cells.Item($r, $c).Font.Size)
        Write-Output ("PL5_OUT_ROW_HEIGHT=" + [string]$pl5.Rows.Item($r).RowHeight)
      }
    }
  }
  $wb.Close($false)
}
finally {
  try { if ($wb) { $wb.Close($false) } } catch {}
  $excel.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
}
