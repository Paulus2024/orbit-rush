param([Parameter(Mandatory=$true)][string]$IdeaHome)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path "$PSScriptRoot/..").Path
$homeDir = (Resolve-Path $IdeaHome).Path
$out = Join-Path $root "out/booth"
$lib = "$out/plugins/orbit/lib"
New-Item -ItemType Directory -Force "$out/classes",$lib | Out-Null
& "$homeDir/jbr/bin/javac.exe" -proc:none -encoding UTF-8 -cp "$homeDir/lib/*" -d "$out/classes" "$PSScriptRoot/BoothBuilder.java"
if ($LASTEXITCODE) { throw 'Builder compilation failed' }
jar.exe cf "$lib/orbit.jar" -C "$out/classes" arcade -C "$PSScriptRoot" META-INF
if ($LASTEXITCODE) { throw 'Plugin packaging failed' }
$base = $out.Replace('\','/')
@"
idea.config.path=$base/config
idea.system.path=$base/system
idea.plugins.path=$base/plugins
idea.log.path=$base/log
"@ | Set-Content "$out/idea.properties" -Encoding ascii
'-Djava.awt.headless=true' | Set-Content "$out/builder.vmoptions" -Encoding ascii
$oldOptions=$env:IDEA_VM_OPTIONS
$env:IDEA_VM_OPTIONS=Join-Path $out "builder.vmoptions"
$oldProperties=$env:IDEA_PROPERTIES
$oldJdk=$env:IDEA_JDK
try {
    $env:IDEA_PROPERTIES=Join-Path $out "idea.properties"
    $env:IDEA_JDK="$homeDir/jbr"
    & "$homeDir/bin/idea.bat" orbitBooth "$root"
    if ($LASTEXITCODE) { throw 'IDE build failed' }
} finally {
    $env:IDEA_VM_OPTIONS=$oldOptions
    $env:IDEA_PROPERTIES=$oldProperties
    $env:IDEA_JDK=$oldJdk
}



