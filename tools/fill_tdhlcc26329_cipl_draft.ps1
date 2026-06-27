$ErrorActionPreference = 'Stop'

function Lbs([double]$kg) {
  return [Math]::Round($kg * 2.20462262185, 2)
}

function SumProp($items, [string]$prop) {
  $s = 0.0
  foreach ($x in $items) { $s += [double]$x.$prop }
  return [Math]::Round($s, 4)
}

function SafeClear($cell) {
  try { $cell.ClearContents() | Out-Null } catch {}
}

function CleanText($value) {
  return ([string]$value -replace [char]0x00A0, '' -replace '\s+', '').Trim()
}

function FindTotalRow($ws, [int]$startRow) {
  for ($r = $startRow; $r -le 80; $r++) {
    $a = [string]$ws.Cells.Item($r, 1).Text
    $b = [string]$ws.Cells.Item($r, 2).Text
    if ($a -like '*TOTAL*' -or $b -like '*TOTAL*') { return $r }
  }
  throw "Total row not found on $($ws.Name)"
}

function FillPL($ws, [array]$items, [int]$idx, [int]$totalCount) {
  $itemStart = 17
  $totalRow = FindTotalRow $ws $itemStart
  $capacity = $totalRow - $itemStart
  if ($items.Count -gt $capacity) {
    $need = $items.Count - $capacity
    for ($n = 0; $n -lt $need; $n++) {
      $ws.Rows.Item($totalRow).Insert() | Out-Null
      $ws.Rows.Item($totalRow - 1).Copy($ws.Rows.Item($totalRow)) | Out-Null
      $totalRow++
    }
  }

  $ws.Range('A2').Value2 = "PACKING  LIST ($idx/$totalCount)"
  $ws.Range('H4').Value2 = 'TDHLCC26329'
  $ws.Range('H5').Value2 = '25/6/2026'
  $ws.Range('H6').Value2 = [string]$items[0].PO
  $ws.Range('C11').Value2 = 'ALUMINIUM FOIL'
  $ws.Range('B12').Value2 = ' Laem Chabang, Thailand'
  $ws.Range('E12').Value2 = 'Cincinnati, United States'
  $ws.Range('B16').Value2 = 'ALUMINIUM FOIL'

  for ($r = $itemStart; $r -lt $totalRow; $r++) {
    foreach ($c in @(1, 2, 4, 5, 6, 7, 8, 9)) {
      SafeClear $ws.Cells.Item($r, $c)
    }
  }

  for ($i = 0; $i -lt $items.Count; $i++) {
    $r = $itemStart + $i
    $it = $items[$i]
    if ($i -eq 0) {
      $ws.Cells.Item($r, 1).Value2 = '300000040134'
      $ws.Cells.Item($r, 2).Value2 = "0.0084MM*1172MM`n0.0003325*46.13"
    }
    $ws.Cells.Item($r, 4).Value2 = [string]$it.Box
    $ws.Cells.Item($r, 5).Value2 = [double](Lbs([double]$it.NW))
    $ws.Cells.Item($r, 6).Value2 = [double]$it.NW
    $ws.Cells.Item($r, 7).Value2 = [double](Lbs([double]$it.GW))
    $ws.Cells.Item($r, 8).Value2 = [double]$it.GW
    try { $ws.Cells.Item($r, 9).Value2 = [string]$it.Wood } catch {}
  }

  $nw = SumProp $items 'NW'
  $gw = SumProp $items 'GW'
  $ws.Cells.Item($totalRow, 2).Value2 = 'TOTAL IN ALL:'
  $ws.Cells.Item($totalRow, 4).Value2 = "$($items.Count)  CASES"
  $ws.Cells.Item($totalRow, 5).Value2 = [double](Lbs($nw))
  $ws.Cells.Item($totalRow, 6).Value2 = [double]$nw
  $ws.Cells.Item($totalRow, 7).Value2 = [double](Lbs($gw))
  $ws.Cells.Item($totalRow, 8).Value2 = [double]$gw

  $containerLabelRow = $totalRow + 2
  $ws.Cells.Item($containerLabelRow, 1).Value2 = 'Container No.:'
  try {
    $ws.Cells.Item($containerLabelRow, 2).MergeArea.ClearContents() | Out-Null
  } catch {
    SafeClear $ws.Cells.Item($containerLabelRow, 2)
  }

  for ($rr = $containerLabelRow + 1; $rr -le $containerLabelRow + 10; $rr++) {
    for ($cc = 1; $cc -le 10; $cc++) {
      $cell = $ws.Cells.Item($rr, $cc)
      $txt = [string]$cell.Value2
      if ($txt -like '*OUT *') {
        $cell.Value2 = ($txt -replace 'OUT\s+\d{1,2}/\d{1,2}/\d{4}', 'OUT 25/6/2026')
      }
    }
  }
}

$desktop = Join-Path $env:USERPROFILE 'Desktop'
$rootDir = Get-ChildItem -LiteralPath $desktop -Directory |
  Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'Template\Prosvic') } |
  Select-Object -First 1
if (-not $rootDir) { throw 'Thai documents workspace not found on Desktop.' }

$templateDir = Join-Path $rootDir.FullName 'Template\Prosvic'
$templateFile = Get-ChildItem -LiteralPath $templateDir -File -Filter '*.xls' |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 1
if (-not $templateFile) { throw "Template not found in: $templateDir" }
$templatePath = $templateFile.FullName

$shipmentRoot = Join-Path $rootDir.FullName 'Shipments\LCC\Prosvic'
$shipmentDir = Get-ChildItem -LiteralPath $shipmentRoot -Directory |
  Where-Object { $_.Name -like 'TDHLCC26329*' } |
  Select-Object -First 1
if (-not $shipmentDir) { throw 'Shipment folder TDHLCC26329 not found.' }
$shipment = $shipmentDir.FullName

$stageName = -join ([char[]](0x5F85, 0x68C0, 0x67E5))
$stageDir = Join-Path (Join-Path $shipment 'Output') $stageName
New-Item -ItemType Directory -Force -Path $stageDir | Out-Null
$outPath = Join-Path $stageDir 'CIPL TDHLCC26329 staging.xls'
Copy-Item -LiteralPath $templatePath -Destination $outPath -Force

$detailsFile = Get-ChildItem -LiteralPath (Join-Path $shipment 'Input') -Recurse -File -Filter '*.xlsx' |
  Where-Object { $_.Name -like '*26329*details*' -or $_.Name -like '*26329*deatils*' } |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 1
if (-not $detailsFile) { throw 'Details workbook not found under shipment Input.' }
$detailsPath = $detailsFile.FullName

$poAmounts = @{
  '4501454043' = 105775.42
  '4501454045' = 108163.04
  '4501454046' = 107124.38
  '4501454047' = 106700.38
  '4501454048' = 109048.92
}

$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false

try {
  $wb = $excel.Workbooks.Open($outPath)
  $dw = $excel.Workbooks.Open($detailsPath, 0, $true)
  $dws = $dw.Worksheets.Item(1)

  $groups = New-Object System.Collections.ArrayList
  $cur = New-Object System.Collections.ArrayList
  for ($r = 2; $r -le $dws.UsedRange.Rows.Count; $r++) {
    $box = $dws.Cells.Item($r, 7).Value2
    $po = CleanText $dws.Cells.Item($r, 24).Value2
    if ($box -and $po) {
      [void]$cur.Add([PSCustomObject]@{
        Box = [string]$box
        NW = [double]$dws.Cells.Item($r, 11).Value2
        GW = [double]$dws.Cells.Item($r, 12).Value2
        Wood = [string]$dws.Cells.Item($r, 21).Value2
        PO = [string](CleanText $po)
      })
    } elseif ($cur.Count -gt 0) {
      [void]$groups.Add(@($cur))
      $cur = New-Object System.Collections.ArrayList
    }
  }
  if ($cur.Count -gt 0) { [void]$groups.Add(@($cur)) }

  $hasPL5 = $false
  foreach ($ws in $wb.Worksheets) {
    if ($ws.Name -eq 'PL5') { $hasPL5 = $true }
  }
  if (-not $hasPL5 -and $groups.Count -ge 5) {
    $pl4 = $wb.Worksheets.Item('PL4')
    $pl4.Copy([Type]::Missing, $pl4)
    $wb.ActiveSheet.Name = 'PL5'
  }

  $s1 = $wb.Worksheets.Item('Sheet1')
  $s1.Range('B2').Value2 = 'TDHLCC26329'
  $s1.Range('B3').Value2 = '25/6/2026'
  $s1.Range('B4').Value2 = 'ALUMINIUM FOIL'
  $s1.Range('B5').Value2 = 'BKKM74722800'
  $s1.Range('B6').Value2 = 'LEAM CHABANG'
  $s1.Range('B7').Value2 = 'Cincinnati'
  $s1.Range('B8').Value2 = 'FOB'

  for ($i = 0; $i -lt $groups.Count; $i++) {
    $g = @($groups[$i])
    $base = 9 + ($i * 7)
    $s1.Cells.Item($base, 2).Value2 = [string]$g[0].PO
    $s1.Cells.Item($base + 1, 2).Value2 = '0.0084MM*1172MM'
    $s1.Cells.Item($base + 2, 2).Value2 = '1100-O'
    $s1.Cells.Item($base + 3, 2).Value2 = [double](SumProp $g 'GW')
    $s1.Cells.Item($base + 4, 2).Value2 = [double](SumProp $g 'NW')
    $s1.Cells.Item($base + 5, 2).Value2 = [double]$g.Count
    $s1.Cells.Item($base + 6, 2).Value2 = 'ANNUAL CONTRACT'
  }
  for ($i = $groups.Count; $i -lt 8; $i++) {
    $base = 9 + ($i * 7)
    for ($rr = $base; $rr -le $base + 6; $rr++) {
      SafeClear $s1.Cells.Item($rr, 2)
    }
  }
  for ($i = 0; $i -lt [Math]::Min(4, $groups.Count); $i++) {
    $g = @($groups[$i])
    $base = 65 + ($i * 4)
    SafeClear $s1.Cells.Item($base, 2)
    $s1.Cells.Item($base + 1, 2).Value2 = [double](SumProp $g 'GW')
    $s1.Cells.Item($base + 2, 2).Value2 = [double](SumProp $g 'NW')
    $s1.Cells.Item($base + 3, 2).Value2 = [double]$g.Count
  }
  $s1.Range('B82').Value2 = 18
  for ($i = 0; $i -lt 8; $i++) {
    $r = 83 + ($i * 3)
    $s1.Cells.Item($r, 2).Value2 = 3670.18
    $s1.Cells.Item($r + 1, 2).Value2 = 2050
    $s1.Cells.Item($r + 2, 2).Value2 = 5921.68
  }

  $ci = $wb.Worksheets.Item('CI')
  $ci.Range('H7:H11').ClearContents() | Out-Null
  for ($i = 0; $i -lt $groups.Count; $i++) {
    $ci.Cells.Item(7 + $i, 8).Value2 = [string]@($groups[$i])[0].PO
  }
  $ci.Range('H13').Value2 = 'TDHLCC26329'
  $ci.Range('M13').Value2 = '25-Jun-2026'
  $ci.Range('J15').Value2 = 'TT Within 100 days after BL date'
  $ci.Range('H17').Value2 = '7607.11.30.00'
  $ci.Range('E21').Value2 = 'Cincinnati, United States'

  $poRows = @(27, 29, 31, 33, 35)
  for ($i = 0; $i -lt $groups.Count; $i++) {
    $g = @($groups[$i])
    $r = $poRows[$i]
    $po = [string]$g[0].PO
    $nw = SumProp $g 'NW'
    $amt = [double]$poAmounts[$po]
    $ci.Cells.Item($r, 1).Value2 = $po
    $ci.Cells.Item($r, 2).Value2 = '300000040134'
    $ci.Cells.Item($r, 3).Value2 = "0.0084MM*1172MM`n0.0003325*46.13"
    $ci.Cells.Item($r, 7).Value2 = [double]$g.Count
    $ci.Cells.Item($r, 8).Value2 = [double](Lbs($nw))
    $ci.Cells.Item($r, 9).Value2 = 'LBS'
    $ci.Cells.Item($r, 10).Value2 = 2.6860
    $ci.Cells.Item($r, 11).Value2 = 3670.18
    $ci.Cells.Item($r, 12).Value2 = 2050
    $ci.Cells.Item($r, 13).NumberFormat = '"USD " #,##0.00'
    $ci.Cells.Item($r, 13).Value2 = [double]$amt
    SafeClear $ci.Cells.Item($r, 14)
    $ci.Cells.Item($r + 1, 8).Value2 = [double]$nw
    $ci.Cells.Item($r + 1, 9).Value2 = 'KGS'
    $ci.Cells.Item($r + 1, 10).Value2 = 5921.68
  }
  if ($groups.Count -ge 5) {
    $ci.Range('A33:N34').Copy() | Out-Null
    $ci.Range('A35:N36').PasteSpecial(-4122) | Out-Null
    $ci.Cells.Item(35, 13).NumberFormat = '"USD " #,##0.00'
  }

  $all = @()
  foreach ($g in $groups) { $all += @($g) }
  $totalNW = SumProp $all 'NW'
  $totalGW = SumProp $all 'GW'
  $totalAmt = 536812.14
  $ci.Range('F41').Value2 = [double]$all.Count
  $ci.Range('H41').Value2 = [double](Lbs($totalNW))
  $ci.Range('K41').Value2 = [double]([Math]::Round($totalNW / 1000, 4))
  $ci.Range('M41').Value2 = 'USD'
  $ci.Range('N41').Value2 = [double]$totalAmt
  $ci.Range('H44').Value2 = [double]$totalNW
  $ci.Range('J44').Value2 = 5.92168
  $ci.Range('M44').Value2 = 'USD'
  $ci.Range('N44').Value2 = [double]$totalAmt

  for ($i = 0; $i -lt $groups.Count; $i++) {
    FillPL ($wb.Worksheets.Item('PL' + ($i + 1))) @($groups[$i]) ($i + 1) $groups.Count
  }

  foreach ($sheetName in @('SI', 'VGM', 'ISF')) {
    try {
      $wb.Worksheets.Item($sheetName).Delete()
    } catch {}
  }
  try {
    $wb.Worksheets.Item('Sheet1').Visible = 0
  } catch {}

  $excel.CalculateFullRebuild()
  $wb.Save()
  $dw.Close($false)
  $wb.Close($true)
  Write-Output "filled groups=$($groups.Count) totalNW=$totalNW totalGW=$totalGW amount=$totalAmt"
}
finally {
  try { if ($dw) { $dw.Close($false) } } catch {}
  try { if ($wb) { $wb.Close($true) } } catch {}
  $excel.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
}
