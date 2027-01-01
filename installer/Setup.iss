; Aeternum Imperium - Inno Setup 6.7.4, App-Modus-Start.
; Nur vorhandenen Edge/Chrome ermitteln und native Windows-Spielverknuepfungen erzeugen.
; AppId fuer alle folgenden Standardinstallationen unveraendert lassen.

#define GameName "Aeternum Imperium"
#define GameVersion "1.4.1"
#define HotfixPayloadHash "2074e812ad8e22bd8b5b381159d7a3d96c5cff8895d43c9ece1031ac5302852f"

[Setup]
AppId={{7D7594F2-3205-4A49-887A-1AE981B502E2}
AppName={#GameName}
AppVersion={#GameVersion}
AppVerName={#GameName} {#GameVersion} – 3D-Hotfix
AppPublisher=Aeternum Imperium
DefaultDirName={localappdata}\Aeternum Imperium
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
OutputBaseFilename=Aeternum_Imperium_1.4.1_3D_Hotfix_Setup
VersionInfoVersion=1.4.1.2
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
Name: "{userprograms}\Aeternum Imperium Standardinstallation\Aeternum Imperium"; Filename: "{code:GetBrowserExe}"; Parameters: "{code:GetAppArguments}"; WorkingDir: "{app}"; IconFilename: "{app}\Aeternum_Imperium.ico"
Name: "{userdesktop}\Aeternum Imperium (Standardinstallation)"; Filename: "{code:GetBrowserExe}"; Parameters: "{code:GetAppArguments}"; WorkingDir: "{app}"; IconFilename: "{app}\Aeternum_Imperium.ico"; Tasks: desktopicon

[Code]
var
  BrowserExe, ExistingDir: String;

function FindBrowser(const ExeName, RelativePath: String): String;
var
  Key, Candidate: String;
begin
  Result := '';
  Key := 'Software\Microsoft\Windows\CurrentVersion\App Paths\' + ExeName;
  if RegQueryStringValue(HKCU, Key, '', Candidate) and FileExists(Candidate) then
  begin
    Result := Candidate;
    Exit;
  end;
  if IsWin64 then
  begin
    if RegQueryStringValue(HKLM64, Key, '', Candidate) and FileExists(Candidate) then
    begin
      Result := Candidate;
      Exit;
    end;
    Candidate := ExpandConstant('{pf64}') + RelativePath;
    if FileExists(Candidate) then
    begin
      Result := Candidate;
      Exit;
    end;
  end;
  if RegQueryStringValue(HKLM32, Key, '', Candidate) and FileExists(Candidate) then
  begin
    Result := Candidate;
    Exit;
  end;
  Candidate := ExpandConstant('{pf32}') + RelativePath;
  if FileExists(Candidate) then
  begin
    Result := Candidate;
    Exit;
  end;
  Candidate := ExpandConstant('{localappdata}') + RelativePath;
  if FileExists(Candidate) then Result := Candidate;
end;

function ResolveBrowser: String;
var
  ProgId, EdgeExe, ChromeExe, PreviousExe: String;
begin
  EdgeExe := FindBrowser('msedge.exe', '\Microsoft\Edge\Application\msedge.exe');
  ChromeExe := FindBrowser('chrome.exe', '\Google\Chrome\Application\chrome.exe');

  { Keep the browser selected by this installer on later repairs. }
  PreviousExe := GetPreviousData('GameBrowser', '');
  if (PreviousExe <> '') and
     ((CompareText(PreviousExe, EdgeExe) = 0) or (CompareText(PreviousExe, ChromeExe) = 0)) then
  begin
    Result := PreviousExe;
    Exit;
  end;

  { Match the existing HTML association to keep its browser profile. }
  ProgId := '';
  RegQueryStringValue(HKCU,
    'Software\Microsoft\Windows\CurrentVersion\Explorer\FileExts\.html\UserChoice',
    'ProgId', ProgId);
  if (Pos('chromehtml', Lowercase(ProgId)) = 1) and (ChromeExe <> '') then
  begin
    Result := ChromeExe;
    Exit;
  end;
  if (Pos('msedgehtm', Lowercase(ProgId)) = 1) and (EdgeExe <> '') then
  begin
    Result := EdgeExe;
    Exit;
  end;
  ProgId := '';
  RegQueryStringValue(HKCU,
    'Software\Microsoft\Windows\Shell\Associations\UrlAssociations\http\UserChoice',
    'ProgId', ProgId);
  if (Pos('chromehtml', Lowercase(ProgId)) = 1) and (ChromeExe <> '') then
    Result := ChromeExe
  else if EdgeExe <> '' then Result := EdgeExe
  else Result := ChromeExe;
end;

function InitializeSetup(): Boolean;
var Key: String;
begin
  Key := 'Software\Microsoft\Windows\CurrentVersion\Uninstall\{7D7594F2-3205-4A49-887A-1AE981B502E2}_is1';
  ExistingDir := '';
  RegQueryStringValue(HKCU, Key, 'InstallLocation', ExistingDir);
  if ExistingDir = '' then RegQueryStringValue(HKCU, Key, 'Inno Setup: App Path', ExistingDir);
  Result := True;
end;

function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if WizardSilent then Exit;
  if (CurPageID = wpSelectDir) and (ExistingDir <> '') and
     (CompareText(RemoveBackslashUnlessRoot(ExpandFileName(WizardDirValue)), RemoveBackslashUnlessRoot(ExpandFileName(ExistingDir))) <> 0) then
  begin
    MsgBox('Für den Hotfix muss der bereits installierte Spielordner ausgewählt bleiben: ' + ExistingDir, mbError, MB_OK);
    Result := False;
  end;
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
var Dir, OldFile, BackupDir, BackupFile, PreviousExe, OldHash: String;
begin
  Result := '';
  Dir := RemoveBackslashUnlessRoot(ExpandFileName(ExpandConstant('{app}')));
  if (ExistingDir <> '') and
     (CompareText(Dir, RemoveBackslashUnlessRoot(ExpandFileName(ExistingDir))) <> 0) then
  begin
    Result := 'Der Hotfix darf keine zweite Installation anlegen. Vorhandener Spielordner: ' + ExistingDir;
    Exit;
  end;
  OldFile := AddBackslash(Dir) + 'Aeternum_Imperium_Standard.html';
  if not FileExists(OldFile) and FileExists(AddBackslash(Dir) + 'Aeternum_Imperium.html') then
  begin
    Result := 'Hier liegt eine ältere Installation mit anderem HTML-Dateinamen. Aus Sicherheitsgründen nicht parallel installieren. Bitte zuerst JSON exportieren und den bisherigen Standardinstaller bzw. die Migration verwenden.';
    Exit;
  end;
  PreviousExe := GetPreviousData('GameBrowser', '');
  BrowserExe := ResolveBrowser;
  if (ExistingDir <> '') and (PreviousExe <> '') and (CompareText(PreviousExe, BrowserExe) <> 0) then
  begin
    Result := 'Der bisherige Spielbrowser konnte nicht gefunden werden. Der Hotfix ändert das Profil nicht. Bitte das bisherige Spielfenster mit dem ursprünglichen Browser wiederherstellen und JSON sichern.';
    Exit;
  end;
  if BrowserExe = '' then
  begin
    Result := 'Das Spielfenster benötigt einen bereits installierten Microsoft Edge oder Google Chrome. Die Installation wurde nicht verändert.';
    Exit;
  end;
  if FileExists(OldFile) then
  begin
    OldHash := GetSHA256OfFile(OldFile);
    if CompareText(OldHash, '{#HotfixPayloadHash}') <> 0 then
    begin
      BackupDir := AddBackslash(Dir) + 'Backups';
      BackupFile := AddBackslash(BackupDir) + 'vor-3D-Hotfix.html';
      if not ForceDirectories(BackupDir) then
      begin Result := 'Sicherungsverzeichnis konnte nicht erstellt werden. Update abgebrochen.'; Exit; end;
      if not FileExists(BackupFile) then
      begin
        if not FileCopy(OldFile, BackupFile, True) then
        begin Result := 'Spiel-Dateisicherung fehlgeschlagen. Update abgebrochen.'; Exit; end;
      end;
      if CompareText(GetSHA256OfFile(BackupFile), OldHash) <> 0 then
      begin Result := 'Die vorhandene Sicherung stimmt nicht mit der zu aktualisierenden Spiel-Datei überein. Update abgebrochen; vorhandene Sicherung bleibt erhalten.'; Exit; end;
    end;
  end;
end;

procedure RegisterPreviousData(PreviousDataKey: Integer);
begin
  SetPreviousData(PreviousDataKey, 'GameBrowser', BrowserExe);
end;

function GetBrowserExe(Param: String): String;
begin
  Result := BrowserExe;
end;

function GetAppArguments(Param: String): String;
var
  Path, Url: String;
begin
  Path := ExpandConstant('{app}\Aeternum_Imperium_Standard.html');
  StringChangeEx(Path, '%', '%25', True);
  StringChangeEx(Path, '#', '%23', True);
  StringChangeEx(Path, '?', '%3F', True);
  StringChangeEx(Path, ' ', '%20', True);
  StringChangeEx(Path, '\', '/', True);
  if Copy(Path, 1, 2) = '//' then
    Url := 'file:' + Path
  else
    Url := 'file:///' + Path;
  Result := '--app="' + Url + '" --no-first-run';
end;

