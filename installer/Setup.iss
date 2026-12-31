; Aeternum Imperium - deklaratives Inno Setup 6.7.4 Projekt.
; Kein eigener Programmcode, keine Skripte oder Befehle beim Installieren.
; AppId fuer alle folgenden Standardinstallationen unveraendert lassen.

#define GameName "Aeternum Imperium"
#define GameVersion "1.4.1"

[Setup]
AppId={{7D7594F2-3205-4A49-887A-1AE981B502E2}
AppName={#GameName}
AppVersion={#GameVersion}
AppVerName={#GameName} {#GameVersion}
AppPublisher=Aeternum Imperium
DefaultDirName={localappdata}\Aeternum Imperium\Standardinstallation
DefaultGroupName=Aeternum Imperium Standardinstallation
DisableWelcomePage=no
DisableDirPage=no
DisableProgramGroupPage=yes
UsePreviousAppDir=yes
DirExistsWarning=auto
PrivilegesRequired=lowest
CloseApplications=no
RestartApplications=no
AllowCancelDuringInstall=yes
Uninstallable=yes
UninstallDisplayIcon={app}\Aeternum_Imperium.ico
UninstallDisplayName=Aeternum Imperium (Standardinstallation)
SetupIconFile=assets\Aeternum_Imperium.ico
WizardStyle=modern dark
WizardImageFile=assets\Wizard.png
WizardSmallImageFile=assets\WizardSmall.png
WizardImageBackColor=#101b26
WizardSmallImageBackColor=#101b26
InfoBeforeFile=Vor_der_Installation.txt
OutputDir=Output
OutputBaseFilename=Aeternum_Imperium_1.4.1_Setup
VersionInfoVersion=1.4.1.0
VersionInfoDescription=Aeternum Imperium Setup
SetupLogging=yes
Compression=lzma2
SolidCompression=no

[Languages]
Name: "german"; MessagesFile: "compiler:Languages\German.isl"

[Tasks]
Name: "desktopicon"; Description: "Spielverknüpfung auf dem Desktop erstellen"; GroupDescription: "Verknüpfungen:"

[Files]
Source: "payload\Aeternum_Imperium.html"; DestDir: "{app}"; DestName: "Aeternum_Imperium_Standard.html"; Flags: ignoreversion
Source: "assets\Aeternum_Imperium.ico"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{userprograms}\Aeternum Imperium Standardinstallation\Aeternum Imperium"; Filename: "{app}\Aeternum_Imperium_Standard.html"; WorkingDir: "{app}"; IconFilename: "{app}\Aeternum_Imperium.ico"
Name: "{userdesktop}\Aeternum Imperium (Standardinstallation)"; Filename: "{app}\Aeternum_Imperium_Standard.html"; WorkingDir: "{app}"; IconFilename: "{app}\Aeternum_Imperium.ico"; Tasks: desktopicon
