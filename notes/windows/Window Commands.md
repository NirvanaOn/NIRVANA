# Windows Command : CMD and PowerShell for Cyber Security

By Kaal · Windows · CMD and PowerShell · Cyber security 

If you work in cyber security, you meet Windows everywhere: on workstations, servers, domain networks and incident-response cases. The command line makes that work faster, and it keeps working over a remote session where there is no mouse. This post collects the Windows commands I rely on in one place, the same way I did for Linux.


## Start here: the first 10 commands to learn

1. `dir` — see what is in a folder
2. `cd` — move around
3. `type file` — print a file
4. `findstr /s /i "text" *.txt` — search through files
5. `tasklist` — see what is running
6. `ipconfig /all` — check your network settings
7. `netstat -ano` — see connections and listening ports
8. `whoami /all` — see who you are and what rights you have
9. `systeminfo` — learn what machine this is
10. `ping host` — test connectivity

## 1. Navigation and listing

Everything starts with knowing where you are and what is in front of you.

- `cd` — show the current folder
- `cd folder` — enter a folder
- `cd ..` — go up one folder
- `cd \` — go to the root of the current drive
- `cd /d D:\data` — change drive and folder in one step
- `D:` — switch to another drive
- `echo %cd%` — print the current folder
- `dir` — list files
- `dir /a` — include hidden and system files
- `dir /s` — list recursively
- `dir /b` — names only
- `dir /o:d` — sort by date, oldest first (`/o:-d` for newest first)
- `dir /q` — show the owner of each file
- `tree` — folder tree
- `tree /f` — folder tree including files
- `cls` — clear the screen
- `Get-ChildItem` (PS) — list files, aliases `ls` and `dir`
- `Get-ChildItem -Force` (PS) — include hidden files
- `Get-Location` (PS) — show the current folder, alias `pwd`
- `Set-Location path` (PS) — change folder, alias `cd`

## 2. Files and folders

Creating, copying, moving and deleting are daily work, so know the safe flags as well as the fast ones.

- `mkdir name` or `md name` — create a folder
- `mkdir a\b\c` — create nested folders
- `rmdir name` — remove an empty folder
- `rmdir /s /q name` — remove a folder and everything in it, without asking
- `del file` — delete a file
- `del /f /q file` — force delete, no prompt
- `del /s *.tmp` — delete matching files in all subfolders
- `copy src dest` — copy a file
- `copy /b a+b c` — join two files into one
- `xcopy src dest /e /i /h /y` — copy folders including empty and hidden ones
- `move src dest` — move a file or folder
- `ren old new` — rename
- `type nul > file` — create an empty file
- `echo text > file` — create a file containing text
- `echo text >> file` — add a line to a file
- `mklink link target` — create a symbolic link (needs admin)
- `mklink /d link target` — symbolic link to a folder
- `mklink /h link target` — hard link
- `attrib file` — show file attributes
- `attrib +h file` — hide a file (`-h` shows it again)
- `attrib -r file` — remove read-only
- `New-Item file -ItemType File` (PS) — create a file
- `Copy-Item`, `Move-Item`, `Rename-Item` (PS) — copy, move, rename
- `Remove-Item path -Recurse -Force` (PS) — delete a folder and its contents

## 3. Viewing and editing files

Logs, configs, scripts and dumps all end up on screen sooner or later.

- `type file` — print a file
- `type file | more` — print one page at a time
- `more file` — page through a file
- `notepad file` — open in Notepad
- `start file` — open with the default app
- `Get-Content file` (PS) — print a file, alias `cat`
- `Get-Content file -Tail 20 -Wait` (PS) — follow a file live, like `tail -f`
- `Get-Content file -TotalCount 10` (PS) — first 10 lines
- `(Get-Content file).Count` (PS) — count lines
- `find /c /v "" file` — count lines in CMD
- `sort file` — sort lines
- `fc file1 file2` — compare two text files
- `comp file1 file2` — compare two files byte by byte
- `Set-Content file 'text'` (PS) — write text to a file
- `Add-Content file 'text'` (PS) — add a line to a file

## 4. Searching text and finding files

A lot of security work is finding the needle in a huge pile of text and files.

- `findstr "text" file` — search text in a file
- `findstr /i "text" file` — ignore case
- `findstr /n "text" file` — show line numbers
- `findstr /s /i "text" *.txt` — search all subfolders
- `findstr /s /i /m "password" *.txt` — list only the names of files that contain the word
- `findstr /v "text" file` — show lines that do not match
- `findstr /r "^error" file` — search with a regular expression
- `findstr /c:"two words" file` — search an exact phrase
- `find "text" file` — simple text search
- `Select-String -Path file -Pattern 'text'` (PS) — search a file
- `Get-ChildItem -Recurse *.log | Select-String 'error'` (PS) — search many files
- `dir /s /b name.txt` — find a file by name
- `where name` — path of a command
- `where /r C:\ name.exe` — search a drive for a file
- `Get-ChildItem C:\ -Recurse -Filter name.txt -ErrorAction SilentlyContinue` (PS) — find a file by name
- `Get-Command name` (PS) — show what a command is and where it lives
- `assoc .txt` — show which file type an extension belongs to
- `ftype` — show which program opens a file type

## 5. Help and documentation

When you cannot remember a flag, the fastest fix is the built-in help.

- `help` — list CMD commands
- `help dir` or `dir /?` — help for one command
- `Get-Help Get-Process -Examples` (PS) — help with examples
- `Get-Help *process*` (PS) — search help topics
- `Get-Command *service*` (PS) — find commands by name
- `Get-Process | Get-Member` (PS) — show the properties and methods of an object
- `Update-Help` (PS) — download the latest help files (run as admin)

## 6. Permissions and ownership

Permissions decide who can read, change or run a file, so they come up in almost every investigation and hardening task. Letters like F, M and RX are explained in the reference tables at the end.

- `icacls file` — show permissions
- `icacls file /grant user:F` — give a user full control
- `icacls dir /grant user:(OI)(CI)M` — give modify rights, inherited by files and subfolders
- `icacls file /deny user:W` — deny write access
- `icacls file /remove user` — remove a user’s entries
- `icacls file /inheritance:r` — remove inherited permissions
- `icacls dir /reset /t` — reset permissions to the inherited defaults, recursively
- `icacls dir /save acl.txt /t` — back up permissions to a file
- `takeown /f file` — take ownership of a file
- `takeown /f dir /r /d y` — take ownership of a folder and everything in it
- `Get-Acl file | Format-List` (PS) — show permissions in PowerShell
- `whoami /priv` — show the privileges of your account

## 7. Users, groups and privileges

Knowing who is on a system, and what they can do, is a basic first check.

- `whoami` — current user
- `whoami /all` — user, groups, SIDs and privileges
- `whoami /groups` — groups you belong to
- `net user` — list local users
- `net user name` — details of one user
- `net user name * /add` — create a user and be prompted for the password
- `net user name /active:no` — disable an account
- `net user name /delete` — delete a user
- `net localgroup` — list local groups
- `net localgroup administrators` — list local administrators
- `net localgroup administrators name /add` — make a user an administrator
- `net localgroup administrators name /delete` — remove a user from administrators
- `net accounts` — show the password policy
- `query user` or `quser` — who is logged in
- `logoff id` — log off a session by ID
- `runas /user:name cmd` — run a program as another user
- `echo %USERNAME%` — current user name
- `echo %USERDOMAIN%` — current domain or computer name
- `net user /domain` — list domain users
- `net group "Domain Admins" /domain` — list a domain group
- `nltest /dclist:domain` — list domain controllers
- `klist` — show your Kerberos tickets
- `Get-LocalUser` (PS) — list local users
- `Get-LocalGroupMember Administrators` (PS) — list local administrators
- `New-LocalUser` (PS) — create a local user
- `Add-LocalGroupMember -Group Administrators -Member name` (PS) — add a user to a group

## 8. Processes and tasks

- `tasklist` — running processes
- `tasklist /v` — with user, status and window title
- `tasklist /svc` — services running inside each process
- `tasklist /m` — loaded DLLs per process
- `tasklist /fi "imagename eq notepad.exe"` — filter by program name
- `tasklist /fi "pid eq 1234"` — filter by process ID
- `tasklist /fi "memusage gt 100000"` — processes using more than 100 MB
- `taskkill /pid 1234` — ask a process to stop
- `taskkill /pid 1234 /f` — force kill
- `taskkill /im name.exe /f` — force kill by name
- `taskkill /im name.exe /f /t` — kill it and its child processes
- `start program` — start a program in a new window
- `start /b program` — run in the background of the same window
- `Get-Process` (PS) — running processes, alias `ps`
- `Get-Process name` (PS) — one program
- `Get-Process | Sort-Object CPU -Descending | Select-Object -First 10` (PS) — top 10 by CPU
- `Get-Process -IncludeUserName` (PS) — show who owns each process (run as admin)
- `Get-CimInstance Win32_Process | Select-Object ProcessId,Name,CommandLine` (PS) — processes with their full command lines
- `Stop-Process -Id 1234 -Force` (PS) — force kill
- `Stop-Process -Name name -Force` (PS) — force kill by name
- `Start-Process program -Verb RunAs` (PS) — start a program as administrator
- `taskmgr` — Task Manager
- `resmon` — Resource Monitor
- `perfmon` — Performance Monitor

## 9. System information

Before you touch a system, learn what it is.

- `hostname` — computer name
- `ver` — Windows version
- `winver` — Windows version in a window
- `systeminfo` — OS, hotfixes, memory, network cards and boot time
- `systeminfo | findstr /b /c:"OS Name" /c:"OS Version"` — just the OS name and version
- `Get-ComputerInfo` (PS) — detailed system information
- `msinfo32` — System Information window
- `echo %COMPUTERNAME%` — computer name
- `driverquery` — list installed drivers
- `Get-HotFix` (PS) — installed updates
- `Get-CimInstance Win32_OperatingSystem | Select-Object LastBootUpTime` (PS) — last boot time
- `Get-CimInstance Win32_Processor` (PS) — CPU details
- `Get-CimInstance Win32_BIOS` (PS) — BIOS and serial number
- `date /t` and `time /t` — current date and time
- `tzutil /g` — show the timezone
- `tzutil /s "India Standard Time"` — set the timezone
- `w32tm /query /status` — time sync status
- `w32tm /resync` — resync the clock
- `Rename-Computer -NewName kaal -Restart` (PS) — change the computer name (run as admin)

## 10. Environment variables

Variables hold paths and settings that scripts and programs depend on.

- `set` — list all variables
- `set VAR` — show variables starting with VAR
- `set VAR=value` — set a variable for this session
- `setx VAR value` — set a variable permanently for your user
- `setx /m VAR value` — set it for the whole machine (needs admin)
- `echo %PATH%` — command search path (avoid `setx` for PATH, it can cut the value)
- `echo %USERPROFILE%` — your home folder
- `echo %APPDATA%` — your roaming app data folder
- `echo %TEMP%` — temporary files folder
- `echo %SystemRoot%` — the Windows folder
- `echo %ERRORLEVEL%` — exit code of the last command (0 means success)
- `$env:PATH` (PS) — show PATH in PowerShell
- `$env:USERNAME` (PS) — current user in PowerShell
- `Get-ChildItem Env:` (PS) — list all environment variables
- `[Environment]::SetEnvironmentVariable('VAR','value','User')` (PS) — set a variable permanently

## 11. Services and event logs

Services run the tools you rely on, and event logs record what happened. Here is how I manage the first and read the second.

- `sc query` — list running services
- `sc query state= all` — list all services (note the space after `=`)
- `sc query name` — status of one service
- `sc qc name` — service configuration and the program it runs
- `sc start name` — start a service
- `sc stop name` — stop a service
- `sc config name start= auto` — start the service automatically at boot
- `sc delete name` — delete a service
- `net start` — list running services
- `net start name` / `net stop name` — start or stop a service
- `Get-Service` (PS) — list services
- `Get-Service | Where-Object Status -eq Running` (PS) — running services only
- `Start-Service name`, `Stop-Service name`, `Restart-Service name` (PS) — control a service
- `Set-Service name -StartupType Automatic` (PS) — change how a service starts
- `services.msc` — Services window
- `wevtutil el` — list all event logs
- `wevtutil qe System /c:10 /rd:true /f:text` — last 10 events from the System log
- `wevtutil cl Application` — clear a log (be careful, this destroys evidence)
- `Get-WinEvent -LogName System -MaxEvents 20` (PS) — last 20 System events
- `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 20` (PS) — last 20 failed logons
- `eventvwr` — Event Viewer

## 12. Software, updates and repair

Keeping Windows updated and knowing how to repair it saves hours.

- `winget search name` — search for a program
- `winget install name` — install a program
- `winget list` — list installed programs
- `winget upgrade` — list programs with updates
- `winget upgrade --all` — update everything
- `winget uninstall name` — remove a program
- `Get-Package` (PS) — list installed packages
- `choco install name` — install with Chocolatey, if it is installed
- `msiexec /i file.msi /qn` — silent install of an MSI package
- `sfc /scannow` — scan and repair protected system files (admin)
- `DISM /Online /Cleanup-Image /CheckHealth` — quick health check of the Windows image
- `DISM /Online /Cleanup-Image /ScanHealth` — deeper scan
- `DISM /Online /Cleanup-Image /RestoreHealth` — repair the Windows image
- `chkdsk C: /f` — fix disk errors (asks to run at next reboot)
- `appwiz.cpl` — Programs and Features
- `cleanmgr` — Disk Cleanup

## 13. Disks, memory and drives

Full disks and low memory cause strange failures. Check space and memory before blaming the tool.

- `Get-Volume` (PS) — drives with size and free space
- `Get-PSDrive -PSProvider FileSystem` (PS) — drives and free space
- `Get-Disk` (PS) — physical disks
- `Get-Partition` (PS) — partitions
- `fsutil volume diskfree C:` — free space on a drive
- `vol` — show a drive’s label and serial number
- `diskpart` — disk management shell, then `list disk` and `list volume` (it can erase disks, so double-check the disk number before any change)
- `chkdsk` — check a disk for errors
- `defrag C: /O` — optimize a drive
- `mountvol` — list volume mount points
- `Get-ChildItem folder -Recurse | Measure-Object Length -Sum` (PS) — total size of a folder in bytes
- `systeminfo | find "Available Physical Memory"` — free memory
- `Get-CimInstance Win32_OperatingSystem | Select-Object FreePhysicalMemory,TotalVisibleMemorySize` (PS) — free and total memory in KB
- `diskmgmt.msc` — Disk Management window

## 14. Archives, hashes and encoding

Archives carry downloads, evidence and backups, and hashes prove they were not changed.

- `tar -cvf archive.tar dir` — create a tar
- `tar -xvf archive.tar` — extract a tar
- `tar -czvf archive.tar.gz dir` — create a gzip tar
- `tar -xzvf archive.tar.gz` — extract a gzip tar
- `tar -tf archive.tar` — list a tar’s contents
- `tar -a -c -f archive.zip dir` — create a zip with the built-in tar
- `tar -xf archive.zip` — extract a zip with the built-in tar
- `Compress-Archive -Path dir -DestinationPath archive.zip` (PS) — create a zip
- `Expand-Archive archive.zip -DestinationPath folder` (PS) — extract a zip
- `expand file.cab dest` — extract a CAB file
- `7z a archive.7z dir` — create a 7z archive (needs 7-Zip)
- `7z x archive.7z` — extract a 7z archive
- `certutil -hashfile file SHA256` — SHA-256 hash of a file
- `certutil -hashfile file MD5` — MD5 hash of a file
- `Get-FileHash file` (PS) — SHA-256 hash of a file
- `Get-FileHash file -Algorithm MD5` (PS) — choose another algorithm
- `certutil -encode in.bin out.b64` — encode a file as base64
- `certutil -decode in.b64 out.bin` — decode a base64 file
- `[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('text'))` (PS) — encode text as base64
- `[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('dGV4dA=='))` (PS) — decode base64 text

## 15. Networking

The network is where most security work happens. I split these into five groups: interfaces and routes, connectivity tests, ports and connections, DNS lookups, and downloads and web requests.

### Interfaces and routes

- `ipconfig` — show IP addresses
- `ipconfig /all` — full details with MAC, DNS and DHCP
- `ipconfig /release` — release the DHCP address
- `ipconfig /renew` — ask for a new DHCP address
- `ipconfig /flushdns` — clear the DNS cache
- `ipconfig /displaydns` — show the DNS cache
- `getmac` — show MAC addresses
- `route print` — show the routing table
- `route add 10.0.0.0 mask 255.255.255.0 192.168.1.1` — add a route
- `arp -a` — show the ARP table
- `netsh interface show interface` — list network interfaces
- `netsh interface ip show config` — show IP configuration
- `netsh wlan show interfaces` — current Wi-Fi connection details
- `netsh wlan show profiles` — saved Wi-Fi networks
- `netsh wlan show profile name=NAME key=clear` — details of a saved Wi-Fi network, including its password on your own machine (needs admin)
- `netsh winsock reset` — reset the network stack (needs a reboot)
- `Get-NetIPAddress` (PS) — IP addresses
- `Get-NetIPConfiguration` (PS) — IP, gateway and DNS together
- `Get-NetAdapter` (PS) — network adapters and their state
- `Get-NetRoute` (PS) — routing table
- `Get-DnsClientServerAddress` (PS) — DNS servers in use

### Testing connectivity

- `ping host` — test connectivity
- `ping -n 4 host` — send 4 pings only
- `ping -t host` — ping until you press `Ctrl+C`
- `ping -a ip` — resolve an IP to a name
- `tracert host` — show the path to a host
- `tracert -d host` — same, without name lookups (faster)
- `pathping host` — traceroute and packet loss together
- `Test-NetConnection host` (PS) — ping test
- `Test-NetConnection host -Port 443` (PS) — check if a TCP port is open
- `Test-NetConnection host -TraceRoute` (PS) — trace the route

### Ports and connections

- `netstat -ano` — all connections with the owning PID
- `netstat -an` — all connections and listening ports
- `netstat -b` — show the program behind each connection (admin)
- `netstat -ano | findstr :80` — check one port
- `netstat -r` — routing table
- `netstat -s` — protocol statistics
- `Get-NetTCPConnection -State Listen` (PS) — listening TCP ports
- `Get-NetTCPConnection -OwningProcess 1234` (PS) — connections of one process
- `Get-NetUDPEndpoint` (PS) — UDP endpoints

### DNS lookups

- `nslookup domain` — DNS lookup
- `nslookup domain 8.8.8.8` — ask a specific DNS server
- `nslookup -type=mx domain` — mail servers
- `nslookup -type=txt domain` — TXT records
- `Resolve-DnsName domain` (PS) — DNS lookup
- `Resolve-DnsName domain -Type MX` (PS) — mail servers
- `Clear-DnsClientCache` (PS) — clear the DNS cache

### Downloads and web requests

- `curl.exe -I url` — show only response headers
- `curl.exe -O url` — save using the remote file name
- `curl.exe -L url` — follow redirects
- `curl.exe ifconfig.me` — show your public IP
- `Invoke-WebRequest url -OutFile file` (PS) — download a file, alias `iwr`
- `Invoke-RestMethod url` (PS) — fetch JSON and turn it into objects
- `python -m http.server 8000` — share the current folder over HTTP (needs Python)

## 16. Remote access and file sharing

Remote access and file transfer run on SSH, Remote Desktop and SMB shares.

- `ssh user@host` — connect over SSH (built into Windows 10 and later)
- `ssh -p port user@host` — connect on a custom port
- `ssh -i key user@host` — connect with a key file
- `ssh-keygen -t ed25519` — generate an SSH key
- `scp file user@host:/path` — copy a file to a host
- `scp user@host:/path/file .` — copy a file from a host
- `Enter-PSSession -ComputerName host` (PS) — interactive PowerShell on a remote machine
- `Invoke-Command -ComputerName host -ScriptBlock { Get-Process }` (PS) — run a command remotely
- `Enable-PSRemoting` (PS) — allow PowerShell remoting on this machine (admin)
- `net use` — list mapped drives
- `net use Z: \\host\share` — map a network share to a drive letter
- `net use Z: /delete` — remove a mapped drive
- `net view \\host` — list the shares of a host
- `net share` — list shares on this machine
- `net share name=C:\path` — share a folder
- `Get-SmbShare` (PS) — list shares on this machine

## 17. Windows Firewall

A firewall rule is one line, and one wrong line can lock you out. Check the status before you change anything.

- `netsh advfirewall show allprofiles` — firewall status for all profiles
- `netsh advfirewall set allprofiles state on` — turn the firewall on (use `off` to turn it off)
- `netsh advfirewall firewall show rule name=all` — list all rules
- `netsh advfirewall firewall add rule name="Allow SSH" dir=in action=allow protocol=TCP localport=22` — allow inbound SSH
- `netsh advfirewall firewall delete rule name="Allow SSH"` — remove a rule
- `netsh advfirewall reset` — reset the firewall to defaults
- `Get-NetFirewallProfile` (PS) — profile status
- `Set-NetFirewallProfile -Profile Domain,Private,Public -Enabled True` (PS) — turn the firewall on
- `Get-NetFirewallRule -Enabled True` (PS) — list enabled rules
- `New-NetFirewallRule -DisplayName 'Allow SSH' -Direction Inbound -Protocol TCP -LocalPort 22 -Action Allow` (PS) — allow inbound SSH
- `Remove-NetFirewallRule -DisplayName 'Allow SSH'` (PS) — remove a rule
- `wf.msc` — Windows Defender Firewall with Advanced Security

## 18. Registry and startup items

The registry holds settings for Windows and programs, and the Run keys show what starts with the system, a classic place to check for persistence.

- `reg query HKLM\Software\Microsoft\Windows\CurrentVersion\Run` — programs that start for every user
- `reg query HKCU\Software\Microsoft\Windows\CurrentVersion\Run` — programs that start for you
- `reg query HKLM\SYSTEM\CurrentControlSet\Services\name` — settings of a service
- `reg query HKLM /f text /s` — search a hive for text
- `reg add HKCU\Software\Test /v Name /t REG_SZ /d value /f` — add or change a value
- `reg delete HKCU\Software\Test /v Name /f` — delete a value
- `reg export HKCU\Software\Test file.reg` — back up a key to a file
- `reg import file.reg` — restore a key from a file
- `Get-ItemProperty 'HKLM:\Software\Microsoft\Windows\CurrentVersion\Run'` (PS) — read a key in PowerShell
- `Get-ChildItem HKLM:\Software` (PS) — browse the registry like folders
- `Get-CimInstance Win32_StartupCommand | Select-Object Name,Command,Location` (PS) — list startup programs
- `shell:startup` — type into `Win+R` to open your Startup folder
- `regedit` — Registry Editor
- `msconfig` — System Configuration, including startup and boot options

## 19. Pipes, redirection and chaining

Pipes and redirection turn small commands into powerful one-liners.

- `command1 | command2` — send the output of one command into another
- `command > file` — save output to a file (overwrites)
- `command >> file` — append output to a file
- `command 2> errors.txt` — save only the error messages
- `command > out.txt 2>&1` — save output and errors together
- `command > nul` — throw the output away
- `command 2> nul` — hide error messages
- `command1 & command2` — run both, one after the other
- `command1 && command2` — run the second only if the first succeeds
- `command1 || command2` — run the second only if the first fails
- `command | clip` — copy the output to the clipboard
- `command | more` — show the output one page at a time
- `^` — escape a special character, or continue a command on the next line
- `for %i in (1 2 3) do echo %i` — loop over a list (use `%%i` inside a `.bat` file)
- `for /l %i in (1,1,5) do echo %i` — count from 1 to 5
- `for /f %i in (file.txt) do echo %i` — loop over the lines of a file
- `if exist file echo yes` — test whether a file exists
- `if %errorlevel% neq 0 echo failed` — react to a failed command
- `@echo off` — hide commands in a batch file
- `set /p name=Name:` — ask the user for input
- `%1`, `%2`, `%*` — batch file arguments
- `pause` — wait for a key press

## 20. PowerShell essentials

PowerShell works with objects instead of plain text, which makes filtering and reporting much easier once the pipeline clicks.

- `$PSVersionTable` — show the PowerShell version
- `Get-ExecutionPolicy` — show the script policy
- `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser` — allow your own local scripts
- `powershell -ExecutionPolicy Bypass -File script.ps1` — run one script ignoring the policy for that run
- `.\script.ps1` — run a script in the current folder
- `Get-Alias` — list aliases
- `Get-History` — show command history
- `Clear-Host` — clear the screen
- `Where-Object { $_.CPU -gt 100 }` — keep only objects that match a condition
- `Select-Object Name,Id` — pick properties
- `Select-Object -First 10` — first 10 results
- `Sort-Object CPU -Descending` — sort results
- `ForEach-Object { $_.Name }` — run something on each object
- `Group-Object Property` — group results and count them
- `Measure-Object` — count items, or add up a property
- `Format-Table -AutoSize` — show results as a neat table
- `Format-List *` — show every property of an object
- `Out-File file` — save output to a file
- `Export-Csv file.csv -NoTypeInformation` — save results as CSV
- `ConvertTo-Json` — turn objects into JSON
- `Tee-Object -FilePath file` — show the output and save it at the same time
- `Out-GridView` — open results in a window you can filter
- `Test-Path path` — check whether a file or folder exists
- `$name = 'value'` — set a variable
- `foreach ($f in Get-ChildItem) { $f.Name }` — loop over items
- `if (Test-Path file) { 'yes' }` — run something only if a condition is true
- `Read-Host 'Name'` — ask the user for input
- `$LASTEXITCODE` — exit code of the last external program
- `Start-Transcript -Path log.txt` — record everything you do in the session (`Stop-Transcript` ends it)
- `Get-Module -ListAvailable` — list installed modules
- `Install-Module name` — install a module from the PowerShell Gallery
- `Import-Module name` — load a module

## 21. Scheduling, power and time

For anything that must run later, run on repeat, or shut the machine down on time.

- `schtasks /query` — list scheduled tasks
- `schtasks /query /fo LIST /v` — detailed list of tasks
- `schtasks /create /tn Backup /tr "C:\scripts\backup.bat" /sc daily /st 02:00` — run a script every day at 02:00
- `schtasks /run /tn Backup` — run a task now
- `schtasks /delete /tn Backup /f` — delete a task
- `Get-ScheduledTask` (PS) — list scheduled tasks
- `shutdown /s /t 0` — shut down now
- `shutdown /r /t 0` — restart now
- `shutdown /s /t 3600` — shut down in one hour
- `shutdown /a` — cancel a scheduled shutdown
- `shutdown /l` — log off
- `shutdown /h` — hibernate
- `timeout /t 5` — wait 5 seconds (add `/nobreak` to ignore key presses)
- `Start-Sleep -Seconds 5` (PS) — wait 5 seconds
- `powercfg /batteryreport` — create a battery health report
- `powercfg /a` — show which sleep states are available
- `rundll32.exe user32.dll,LockWorkStation` — lock the screen from the command line

## 22. Keyboard shortcuts and Run commands

Shortcuts save more time than any single command.

Windows:

- `Win+R` — open the Run dialog
- `Win+X` — power user menu with Terminal and Computer Management
- `Win+E` — File Explorer
- `Win+L` — lock the PC
- `Win+D` — show the desktop
- `Win+V` — clipboard history
- `Win+Shift+S` — screenshot tool
- `Win+I` — Settings
- `Win+Arrow keys` — snap windows
- `Ctrl+Shift+Esc` — Task Manager
- `Ctrl+Shift+Enter` — in Start search or Run, open the program as administrator
- `Alt+Tab` — switch between windows
- `Alt+F4` — close the window

Command Prompt:

- `Tab` — autocomplete, press again to cycle
- `Up` / `Down` — walk through your history
- `F7` — pop up a list of your history
- `F3` — repeat the last command
- `Esc` — clear the current line
- `Ctrl+C` — stop the running command
- `Alt+F7` — clear the command history

Windows Terminal:

- `Ctrl+Shift+T` — new tab
- `Ctrl+Shift+W` — close the tab
- `Ctrl+Shift+C` / `Ctrl+Shift+V` — copy and paste
- `Ctrl+Shift+P` — command palette
- `Ctrl+Shift+F` — search the output
- `Alt+Shift+D` — duplicate the pane
- `Alt+Shift+-` / `Alt+Shift++` — split the pane horizontally or vertically

## 23. Quick reference tables

Small tables I keep checking: permission letters, equivalents between CMD, PowerShell and Linux, event IDs and where things live on a Windows system.

### icacls permission letters

|   |   |
|---|---|
|Letter|Meaning|
|`F`|full control|
|`M`|modify (read, write, execute and delete)|
|`RX`|read and execute|
|`R`|read only|
|`W`|write only|
|`D`|delete|
|`N`|no access|

Example: `icacls file /grant user:RX` gives a user read and execute rights.

### icacls inheritance flags

|   |   |
|---|---|
|Flag|Meaning|
|`(OI)`|object inherit: files inside the folder get the permission|
|`(CI)`|container inherit: subfolders get the permission|
|`(IO)`|inherit only: applies to children, not to the folder itself|
|`(NP)`|no propagate: only the next level inherits|

Use `(OI)(CI)` together for a folder whose files and subfolders should both inherit, for example `icacls dir /grant user:(OI)(CI)M`.

### File attributes (`attrib`)

|   |   |
|---|---|
|Letter|Meaning|
|`R`|read-only|
|`A`|archive, changed since the last backup|
|`S`|system file|
|`H`|hidden|
|`I`|not content indexed|

### CMD, PowerShell and Linux equivalents

|   |   |   |
|---|---|---|
|CMD|PowerShell|Linux|
|`dir`|`Get-ChildItem`|`ls`|
|`cd`|`Set-Location`|`cd`|
|`cls`|`Clear-Host`|`clear`|
|`type`|`Get-Content`|`cat`|
|`more`|`Out-Host -Paging`|`less`|
|`copy`|`Copy-Item`|`cp`|
|`move`|`Move-Item`|`mv`|
|`del`|`Remove-Item`|`rm`|
|`mkdir`|`New-Item -ItemType Directory`|`mkdir`|
|`findstr`|`Select-String`|`grep`|
|`where`|`Get-Command`|`which`|
|`tasklist`|`Get-Process`|`ps`|
|`taskkill`|`Stop-Process`|`kill`|
|`ipconfig`|`Get-NetIPAddress`|`ip a`|
|`netstat -ano`|`Get-NetTCPConnection`|`ss -tulnp`|
|`ping`|`Test-Connection`|`ping`|
|`nslookup`|`Resolve-DnsName`|`dig`|
|`set`|`Get-ChildItem Env:`|`env`|
|`systeminfo`|`Get-ComputerInfo`|`uname -a`|
|`sc query`|`Get-Service`|`systemctl status`|
|`schtasks`|`Get-ScheduledTask`|`crontab -l`|
|`icacls`|`Get-Acl`|`getfacl` and `chmod`|
|`shutdown`|`Stop-Computer`|`shutdown`|
|`curl.exe`|`Invoke-WebRequest`|`curl`|
|`tar`|`Compress-Archive`|`tar` and `zip`|

### Common error and exit codes (check with `echo %errorlevel%`)

|   |   |
|---|---|
|Code|Meaning|
|0|success|
|1|general error|
|2|file not found|
|3|path not found|
|5|access denied|
|32|file is in use by another process|
|87|invalid parameter|
|1223|cancelled by the user, for example a declined UAC prompt|
|9009|command not found in CMD|

Decode any Windows error number with `net helpmsg 5`.

### Robocopy exit codes

|   |   |
|---|---|
|Code|Meaning|
|0|nothing to copy, already in sync|
|1|files were copied|
|2|extra files exist in the destination|
|3|files were copied and extra files exist|
|4|mismatched files or folders found|
|5 to 7|a mix of the codes above|
|8 or higher|at least one failure|

### Important Windows event IDs

|   |   |   |
|---|---|---|
|Event ID|Log|Meaning|
|4624|Security|successful logon|
|4625|Security|failed logon|
|4634|Security|logoff|
|4648|Security|logon using explicit credentials|
|4672|Security|special privileges assigned (an admin logon)|
|4688|Security|new process created|
|4698|Security|scheduled task created|
|4720|Security|user account created|
|4724|Security|password reset attempted|
|4732|Security|member added to a local group|
|4740|Security|account locked out|
|4768|Security|Kerberos ticket requested|
|4776|Security|NTLM credentials checked|
|1102|Security|audit log cleared|
|7045|System|new service installed|
|4104|PowerShell Operational|script block logged|

### Logon types (in event 4624)

|   |   |
|---|---|
|Type|Meaning|
|2|interactive, at the keyboard|
|3|network, for example a file share|
|4|batch, such as a scheduled task|
|5|service|
|7|unlock|
|9|new credentials, as with `runas /netonly`|
|10|remote interactive, Remote Desktop|
|11|cached interactive, offline domain logon|

### Common ports on Windows

|   |   |
|---|---|
|Port|Service|
|53|DNS|
|80|HTTP|
|88|Kerberos|
|123|NTP (UDP)|
|135|RPC endpoint mapper|
|137, 138|NetBIOS name and datagram (UDP)|
|139|NetBIOS session|
|389|LDAP|
|443|HTTPS|
|445|SMB|
|636|LDAPS|
|1433|Microsoft SQL Server|
|3268|Active Directory global catalog|
|3389|Remote Desktop (RDP)|
|5985|WinRM over HTTP|
|5986|WinRM over HTTPS|

### Important folders and files

|   |   |
|---|---|
|Path|What lives there|
|`C:\Windows`|the operating system|
|`C:\Windows\System32`|core programs and DLLs|
|`C:\Windows\System32\drivers\etc\hosts`|the hosts file|
|`C:\Windows\System32\config`|registry hive files (SAM, SYSTEM, SECURITY, SOFTWARE)|
|`C:\Windows\System32\winevt\Logs`|event log files (`.evtx`)|
|`C:\Windows\System32\Tasks`|scheduled task definitions|
|`C:\Windows\Prefetch`|traces of programs that have run|
|`C:\Windows\Temp`, `%TEMP%`|temporary files|
|`C:\Users\name`|a user’s profile|
|`NTUSER.DAT`|the user’s registry hive, inside the profile|
|`%APPDATA%`|roaming application data|
|`%LOCALAPPDATA%`|local application data|
|`C:\ProgramData`|data shared by all users|
|`C:\Program Files`|64-bit programs|
|`C:\Program Files (x86)`|32-bit programs|
|`%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup`|programs that start for your user|
|`C:\ProgramData\Microsoft\Windows\Start Menu\Programs\StartUp`|programs that start for every user|

### Registry hives and key paths

|   |   |
|---|---|
|Hive or key|Meaning|
|`HKLM`|settings for the whole machine|
|`HKCU`|settings for the current user|
|`HKCR`|file associations|
|`HKU`|all loaded user profiles|
|`HKCC`|current hardware profile|
|`HKLM\Software\Microsoft\Windows\CurrentVersion\Run`|programs that start for every user|
|`HKCU\Software\Microsoft\Windows\CurrentVersion\Run`|programs that start for you|
|`...\CurrentVersion\RunOnce`|programs that start once, then are removed|
|`HKLM\SYSTEM\CurrentControlSet\Services`|services and drivers|
|`HKLM\SAM`|local account database|

### Well-known SIDs

|                |                                |
| -------------- | ------------------------------ |
| SID            | Meaning                        |
| `S-1-1-0`      | Everyone                       |
| `S-1-5-18`     | Local System                   |
| `S-1-5-19`     | Local Service                  |
| `S-1-5-20`     | Network Service                |
| `S-1-5-32-544` | Administrators group           |
| `S-1-5-32-545` | Users group                    |
| ends in `-500` | built-in Administrator account |
| ends in `-501` | Guest account                  |
| ends in `-512` | Domain Admins group            |

### Run dialog shortcuts (`Win+R`)

|                 |                                          |
| --------------- | ---------------------------------------- |
| Command         | Opens                                    |
| `cmd`           | Command Prompt                           |
| `powershell`    | PowerShell                               |
| `regedit`       | Registry Editor                          |
| `services.msc`  | Services                                 |
| `eventvwr`      | Event Viewer                             |
| `taskmgr`       | Task Manager                             |
| `compmgmt.msc`  | Computer Management                      |
| `lusrmgr.msc`   | Local Users and Groups                   |
| `devmgmt.msc`   | Device Manager                           |
| `diskmgmt.msc`  | Disk Management                          |
| `gpedit.msc`    | Local Group Policy Editor (Pro editions) |
| `secpol.msc`    | Local Security Policy                    |
| `wf.msc`        | Windows Firewall with Advanced Security  |
| `ncpa.cpl`      | Network Connections                      |
| `appwiz.cpl`    | Programs and Features                    |
| `sysdm.cpl`     | System Properties                        |
| `mstsc`         | Remote Desktop                           |
| `resmon`        | Resource Monitor                         |
| `msconfig`      | System Configuration                     |
| `msinfo32`      | System Information                       |
| `%temp%`        | your temporary files folder              |
| `shell:startup` | your Startup folder                      |

## Final thoughts

You do not need to memorize all of this. Learn a few commands each week, use them on real tasks in a lab or VM, and come back here when you forget a flag. Over time the command line stops feeling like a wall of text and starts feeling like a toolbox.

If this list helped you, bookmark it and share it with someone who is starting out with Windows security.
