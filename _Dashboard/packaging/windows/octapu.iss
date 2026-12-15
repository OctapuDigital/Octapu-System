; The Windows installer for Octapu System, built by dev/build.js with Inno Setup (free:
; https://jrsoftware.org/isinfo.php). It installs for the current user, so it doesn't need an
; administrator, and adds Start-menu (and, if chosen, desktop) shortcuts and an uninstaller.
; Uninstalling removes the program only: the data folder is never touched.
;   iscc /DVersion=0.11.0 /DSource=<dist\Octapu-System-...-windows-x64> octapu.iss

#ifndef Version
  #define Version "0.0.0"
#endif
#ifndef Source
  #error Pass /DSource=<the built folder> (dev/build.js does).
#endif

[Setup]
AppId={{6E0C4C2B-6A44-4B83-9C07-0C7A1C3E5D21}
AppName=Octapu System
AppVersion={#Version}
AppPublisher=Octapu System
DefaultDirName={autopf}\Octapu System
DefaultGroupName=Octapu System
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputBaseFilename=Octapu-System-{#Version}-windows-x64-setup
UninstallDisplayIcon={app}\Octapu.exe
; The installer shows the logo too (dev/make-icons.js); the shortcuts take Octapu.exe's own.
SetupIconFile=octapu.ico
Compression=lzma2
SolidCompression=yes
WizardStyle=modern

[Tasks]
Name: "desktopicon"; Description: "Add a desktop shortcut"; GroupDescription: "Shortcuts:"

[Files]
Source: "{#Source}\*"; DestDir: "{app}"; Flags: recursesubdirs ignoreversion

[Icons]
Name: "{group}\Octapu System"; Filename: "{app}\Octapu.exe"; WorkingDir: "{app}"
Name: "{autodesktop}\Octapu System"; Filename: "{app}\Octapu.exe"; WorkingDir: "{app}"; Tasks: desktopicon

[Run]
Filename: "{app}\Octapu.exe"; Description: "Start Octapu System"; Flags: nowait postinstall skipifsilent
