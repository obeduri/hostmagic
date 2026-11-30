; Hostmagic Inno Setup 6 Windows Installer Script
; Compile with: iscc /DAppVersion=1.2.0 /DStageDir=..\..\..\dist\installers\stage\windows-x64 installers\native\windows\hostmagic.iss

#ifndef AppVersion
  #define AppVersion "1.2.0"
#endif

#ifndef StageDir
  #define StageDir "..\..\..\dist\installers\stage\windows-x64"
#endif

#ifndef OutputDir
  #define OutputDir "..\..\..\dist\installers"
#endif

[Setup]
AppId={{9B7F51F4-E6B1-4C94-94C4-26E5D47C7A10}
AppName=Hostmagic
AppVersion={#AppVersion}
AppVerName=Hostmagic v{#AppVersion}
AppPublisher=Hostmagic
AppPublisherURL=https://github.com/obeduri/hostmagic
AppSupportURL=https://github.com/obeduri/hostmagic/issues
DefaultDirName={localappdata}\Hostmagic
DefaultGroupName=Hostmagic
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir={#OutputDir}
OutputBaseFilename=HostmagicSetup-v{#AppVersion}-windows-x64
SetupIconFile={#StageDir}\hostmagic.ico
UninstallDisplayIcon={app}\bin\hostmagic.ico
LicenseFile={#StageDir}\LICENSE
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
ChangesEnvironment=yes

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "addtopath"; Description: "Add Hostmagic CLI (hostmagic & hm) to PATH"; Flags: checkedonce
Name: "autostart"; Description: "Start Hostmagic Gateway automatically on Windows login"; Flags: unchecked

[Files]
Source: "{#StageDir}\hostmagic.exe"; DestDir: "{app}\bin"; Flags: ignoreversion
Source: "{#StageDir}\hostmagic.exe"; DestDir: "{app}\bin"; DestName: "hm.exe"; Flags: ignoreversion
Source: "{#StageDir}\hostmagic.ico"; DestDir: "{app}\bin"; Flags: ignoreversion
Source: "{#StageDir}\magichost.webp"; DestDir: "{app}\bin"; Flags: ignoreversion
Source: "{#StageDir}\LICENSE"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#StageDir}\README.md"; DestDir: "{app}"; Flags: ignoreversion

[Run]
Filename: "{app}\bin\hostmagic.exe"; Parameters: "autostart --enable"; Tasks: autostart; Flags: runhidden waituntilterminated
Filename: "{app}\bin\hostmagic.exe"; Parameters: "--help"; Description: "Open terminal command summary"; Flags: postinstall skipifsilent shellexec unchecked

[UninstallRun]
Filename: "{app}\bin\hostmagic.exe"; Parameters: "autostart --disable"; Flags: runhidden waituntilterminated

[Code]
function NeedsAddPath(Param: string): Boolean;
var
  OrigPath: string;
  ScopeKey: Integer;
begin
  if IsAdminInstallMode then
    ScopeKey := HKLM
  else
    ScopeKey := HKCU;

  if IsAdminInstallMode then
  begin
    if not RegQueryStringValue(ScopeKey, 'SYSTEM\CurrentControlSet\Control\Session Manager\Environment', 'Path', OrigPath) then
    begin
      Result := True;
      exit;
    end;
  end
  else
  begin
    if not RegQueryStringValue(ScopeKey, 'Environment', 'Path', OrigPath) then
    begin
      Result := True;
      exit;
    end;
  end;

  Result := Pos(';' + UpperCase(Param) + ';', ';' + UpperCase(OrigPath) + ';') = 0;
end;

procedure UpdateSystemPath(AddPath: Boolean);
var
  BinDir: string;
  RegKey: string;
  RootKey: Integer;
  OrigPath: string;
  NewPath: string;
  P: Integer;
begin
  BinDir := ExpandConstant('{app}\bin');
  if IsAdminInstallMode then
  begin
    RootKey := HKLM;
    RegKey := 'SYSTEM\CurrentControlSet\Control\Session Manager\Environment';
  end
  else
  begin
    RootKey := HKCU;
    RegKey := 'Environment';
  end;

  if not RegQueryStringValue(RootKey, RegKey, 'Path', OrigPath) then
    OrigPath := '';

  if AddPath then
  begin
    if NeedsAddPath(BinDir) then
    begin
      if (Length(OrigPath) > 0) and (Copy(OrigPath, Length(OrigPath), 1) <> ';') then
        NewPath := OrigPath + ';' + BinDir
      else
        NewPath := OrigPath + BinDir;
      RegWriteExpandStringValue(RootKey, RegKey, 'Path', NewPath);
    end;
  end
  else
  begin
    NewPath := ';' + OrigPath + ';';
    P := Pos(';' + UpperCase(BinDir) + ';', UpperCase(NewPath));
    if P > 0 then
    begin
      Delete(NewPath, P + 1, Length(BinDir) + 1);
      if (Length(NewPath) > 0) and (NewPath[1] = ';') then
        Delete(NewPath, 1, 1);
      if (Length(NewPath) > 0) and (NewPath[Length(NewPath)] = ';') then
        Delete(NewPath, Length(NewPath), 1);
      RegWriteExpandStringValue(RootKey, RegKey, 'Path', NewPath);
    end;
  end;
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if (CurStep = ssPostInstall) and WizardIsTaskSelected('addtopath') then
    UpdateSystemPath(True);
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
begin
  if CurUninstallStep = usPostUninstall then
    UpdateSystemPath(False);
end;
