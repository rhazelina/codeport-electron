$target = 'c:\Users\Arie\Desktop\Code Porting\README.md'
Copy-Item $target "$target.bak" -Force -ErrorAction SilentlyContinue
'# Project Codebase' | Out-File -FilePath $target -Encoding utf8
$root = 'c:\Users\Arie\Desktop\Code Porting'
$files = Get-ChildItem -Path $root -Recurse -File | Where-Object { $_.FullName -notmatch 'node_modules|dist|\.git|resource|package-lock.json|README.md|README.md.bak|.gemini|generate_readme.ps1' }
foreach ($file in $files) {
    $relPath = $file.FullName.Substring($root.Length + 1)
    "`n## $relPath" | Out-File -FilePath $target -Append -Encoding utf8
    $ext = $file.Extension.TrimStart('.')
    if ($ext -eq '') { $ext = 'txt' }
    "`n" + '```' + $ext | Out-File -FilePath $target -Append -Encoding utf8
    Get-Content $file.FullName | Out-File -FilePath $target -Append -Encoding utf8
    "`n" + '```' | Out-File -FilePath $target -Append -Encoding utf8
}
