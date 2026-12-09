# Kali Commands : Linux Commands for Cyber Security

By Kaal · Kali Linux · Cyber security 

If you work in cyber security, you live in the terminal. After enough time on Kali Linux, the same commands keep coming back: the ones for moving around, hunting through files, checking what is running, probing the network and keeping the system healthy. This post collects all of them in one place.


## 1. Navigation and listing

Everything starts with knowing where you are. These are the commands I use to move around the filesystem and see what is in front of me.

- `pwd` — show the current directory
- `cd ..` — go up one directory
- `cd ~` or `cd` — go to your home directory
- `cd -` — go back to the previous directory
- `cd /` — go to the root of the filesystem
- `ls` — list files
- `ls -al` — list all files, including hidden, with details
- `ls -lh` — list with human-readable sizes
- `ls -lt` — sort by modified time, newest first
- `ls -ltr` — oldest first, so the newest file is at the bottom
- `ls -a` — show hidden files
- `ls -R` — list folders recursively
- `ls -l` — read permissions as `rwxr-xr-x` (owner, group, others)
- `tree -ap -L 1` — tree view, 1 level deep, with hidden files and permissions
- `tree -d` — show folders only
- `realpath file` — full absolute path of a file

## 2. Files and directories

Creating, copying, moving and deleting files is daily work, so it pays to know the safe flags as well as the fast ones.

- `mkdir name` — create a directory
- `mkdir -p new/path/to/dir` — create nested directories in one go
- `mkdir -p proj/{src,docs,tests}` — create several folders at once
- `rmdir dir` — remove an empty directory
- `rm file` — delete a file
- `rm -i file` — ask before deleting
- `rm -rf dir` — delete a directory and everything in it, with no confirmation
- `cp source dest` — copy a file
- `cp -r dir dir.bak` — copy a folder
- `cp -a src dest` — copy keeping permissions, owners and timestamps
- `mv file dest` — move or rename a file
- `mv -i src dest` — ask before overwriting
- `touch filename` — create an empty file or update its timestamp
- `touch file{1..5}.txt` — create file1.txt to file5.txt
- `rename 's/old/new/' *.txt` — rename many files at once
- `ln -s target link` — symbolic link (shortcut)
- `ln target link` — hard link
- `stat file` — size, permissions and timestamps of a file
- `file name` — detect what a file really is

## 3. Viewing and editing files

Logs, configs, scripts and dumps all end up on screen sooner or later. These commands let you read, compare and edit them without leaving the terminal.

- `cat filename` — print a file
- `cat -n filename` — print with line numbers
- `cat a b > c` — join two files into one
- `cat > file` — type text straight into a file, press `Ctrl+D` to save
- `echo 'text' > file` — create a file containing a line of text
- `echo 'text' >> file` — add a line to the end of a file
- `less file` — scroll through a file (`q` quits, `/word` searches, `G` goes to the end, `g` to the top)
- `less -N file` — view with line numbers
- `more file` — page through a file
- `head file` — first 10 lines
- `head -n 5 file` — first 5 lines
- `tail file` — last 10 lines
- `tail -n 50 file` — last 50 lines
- `tail -f path/to/logfile` — follow a log file live
- `nl file` — print with numbered lines
- `tac file` — print from the last line to the first
- `nano filename` — simple terminal editor
- `vim filename` — advanced editor (`:wq` saves and quits, `:q!` quits without saving)
- `sudoedit file` — edit a root-owned file safely
- `wc -l filename` — count lines
- `wc -w file` — count words
- `wc file` — count lines, words and bytes
- `xxd filename` — hex dump of a file
- `strings filename` — print readable text inside a binary
- `exiftool filename` — show file metadata
- `diff file1 file2` — show differences between two files
- `diff -u old new` — differences in unified format
- `sed -n '5,10p' file` — print only lines 5 to 10

## 4. Searching and processing text

A lot of security work is finding the needle in a huge pile of text. `grep`, `awk`, `sed` and their friends do most of that job.

- `grep 'pattern' file` — search text in a file
- `grep -r 'pattern' dir` — search recursively
- `grep -rn 'text' .` — recursive search with line numbers
- `grep -i 'pattern' file` — ignore case
- `grep -n 'pattern' file` — show line numbers
- `grep -v 'pattern' file` — show lines that do not match
- `grep -E 'one|two' file` — match either pattern
- `grep -C 3 'text' file` — show 3 lines of context around each match
- `zgrep 'text' file.gz` — search inside compressed files
- `rg 'text'` — ripgrep, very fast search through a folder (`sudo apt install ripgrep`)
- `sort filename` — sort lines
- `sort -r filename` — sort in reverse
- `uniq filename` — remove adjacent duplicate lines
- `sort file | uniq -c | sort -nr` — count duplicates and rank them
- `cut -d',' -f2 file` — pick the second column from comma-separated text
- `awk '{print $1}' file` — print the first column
- `sed 's/old/new/g' file` — find and replace text
- `sed -i 's/old/new/g' file` — replace inside the file itself
- `tr 'a-z' 'A-Z'` — convert lowercase to uppercase
- `column -t file` — line up text into neat columns
- `xargs` — turn piped lines into arguments, for example `find . -name '*.tmp' | xargs rm`
- `jq '.key' file.json` — pull a value out of JSON
- `some tool | jq` — pretty-print and filter JSON from a command
- `echo 'base64string' | base64 -d` — decode base64 text
- `base64 file` — encode a file as text
- `tee filename` — write output to the screen and a file at once

## 5. Finding files and commands

On an unfamiliar machine you rarely know where anything lives. These commands find files, binaries and the tools that run them.

- `find / -name 'filename'` — find a file by name
- `find / -name '*.txt'` — find by pattern
- `find / -type f -name 'filename'` — files only
- `find / -type d -name 'dirname'` — directories only
- `find / -user username` — files owned by a user
- `find / -perm -4000` — find SUID files (privilege escalation checks)
- `find / -perm -o+w` — find world-writable files
- `find . -mtime -1` — files changed in the last day
- `find . -size +100M` — files larger than 100 MB
- `find . -name '*.log' -exec ls -lh {} +` — run a command on every file found
- `locate file` — fast search using the index
- `updatedb` — update the `locate` index
- `fdfind name` — fast file search by name (`fd` on other distros)
- `fzf` — fuzzy finder, for example `vim $(fzf)` opens a chosen file
- `which command` — path of a command
- `which -a command` — every match in your PATH
- `whereis command` — binary, source and man page locations
- `type command` — shows if it is a builtin, alias or file
- `command -v name` — check if a command exists
- `compgen -c | grep word` — list commands that contain a word

## 6. Help and documentation

When you cannot remember a flag, the fastest fix is the built-in help, not a browser tab.

- `man command` — full manual page (`q` quits)
- `man -k word` / `apropos word` — search manual pages by keyword
- `command --help` — quick usage summary
- `help cd` — help for shell built-ins
- `whatis command` — one-line description of a command
- `tldr command` — short practical examples instead of the full manual

## 7. Permissions and ownership

Permissions decide who can read, change or run a file, so they come up in almost every investigation and every hardening task. Read these carefully before running them, especially with `-R`.

- `chmod 777 filename` — everyone can read, write and execute (avoid this)
- `chmod +x filename` — make a file executable (`-x` removes it, `-w` removes write)
- `chmod u+x file` — executable for you only
- `chmod 755 file` — owner can do everything, others read and run (typical for scripts)
- `chmod 644 file` — owner reads and writes, others read (typical for files)
- `chmod 600 file` — private to the owner (needed for SSH keys)
- `chmod -R 755 dir` — apply to a folder and everything inside
- `chown username filename` — change the file owner
- `chown user:group filename` — change owner and group
- `chown -R user:group dir` — change owner of a folder and its contents
- `sudo chown $USER:$USER file` — take ownership of a file
- `umask` — show default permissions for new files
- `getfacl file` — show extended ACL permissions
- `setfacl -m u:user:rw file` — give one user read/write via ACL
- `chattr +i file` — make a file immutable

## 8. Users, groups and sudo

Knowing who is on a system, and what they can do with `sudo`, is basic hygiene and a common first check.

- `whoami` — show the current user
- `id` — show user ID and groups
- `who` — who is logged in
- `w` — who is logged in and what they are doing
- `last -n 10` — last 10 logins
- `useradd username` — create a user
- `passwd username` — set a user’s password
- `userdel username` — delete a user
- `userdel -r username` — delete a user and their home directory
- `usermod -aG group username` — add a user to a group
- `usermod -l newname oldname` — rename a user
- `groupadd groupname` — create a group
- `groupdel groupname` — delete a group
- `groups username` — list a user’s groups
- `cat /etc/passwd` — list user accounts
- `cat /etc/shadow` — password hashes (root only)
- `cat /etc/group` — list groups
- `su username` — switch to another user
- `su -` — switch to root with root’s environment
- `sudo command` — run a command as root
- `sudo -l` — list what you can run with sudo
- `sudo su` — become root
- `sudo visudo` — safely edit the sudoers file

## 9. Processes and jobs

Whatever is slow, stuck or suspicious on a system is a process. These commands show what is running, what it is doing and how to stop it.

- `ps` — processes in the current shell
- `ps aux` — all running processes
- `ps aux | grep name` — find a process by name
- `ps -ef --forest` — process tree showing parent and child
- `pstree` — processes as a tree
- `top` — live process monitor (`M` sorts by memory, `P` by CPU, `k` kills, `q` quits)
- `pgrep -a name` — find processes by name with their full command
- `kill PID` — ask a process to stop
- `kill -15 PID` — ask a process to quit cleanly (the default signal)
- `kill -9 PID` — force kill a process
- `killall name` — kill all processes with that name
- `pkill name` — kill processes by name pattern
- `jobs` — list background jobs
- `fg` — bring a job to the foreground
- `bg` — resume a job in the background
- `command &` — run a command in the background
- `nohup command &` — keep a job running after you close the terminal
- `command & disown` — detach a background job from the shell
- `nice -n 10 command` — run with lower priority
- `lsof` — list open files and ports
- `lsof -i :8080` — find what is using a port
- `fuser -k 8080/tcp` — kill whatever is using a port
- `time command` — measure how long a command takes
- `timeout 10 command` — stop a command after 10 seconds

## 10. System information

Before you touch a system, learn what it is. These commands report the OS, kernel, hardware, time and identity of the machine.

- `hostname` — show the hostname
- `hostname -I` — all IP addresses of this machine
- `sudo hostnamectl set-hostname kaal` — set the hostname
- `sudo nano /etc/hosts` — edit the hosts file
- `uname -a` — all kernel info
- `uname -r` — kernel version
- `uname -m` — CPU architecture (x86_64, aarch64)
- `cat /etc/os-release` — OS version
- `lsb_release -a` — distribution name and version
- `uptime` — how long the system has been up, and the load
- `date` — current date and time
- `cal` — calendar in the terminal
- `timedatectl` — show time, timezone and sync status
- `sudo timedatectl set-timezone Asia/Kolkata` — set the timezone
- `lscpu` — CPU info
- `lsusb` — USB devices
- `lspci` — PCI devices such as graphics and network cards
- `lsmod` — loaded kernel modules
- `env` / `printenv` — show environment variables

## 11. Services and logs

Services run the tools you rely on and write the logs you investigate. Here is how I manage them and read what they say.

- `systemctl status name` — check a service
- `systemctl start name` — start a service
- `systemctl stop name` — stop a service
- `systemctl restart name` — restart a service
- `systemctl enable name` — start a service at boot
- `systemctl enable --now name` — start now and at every boot
- `systemctl disable name` — stop starting at boot
- `systemctl --failed` — list services that failed
- `systemctl list-unit-files --state=enabled` — services that start at boot
- `journalctl` — system logs
- `journalctl -u servicename` — logs for one service
- `journalctl -u name -f` — follow one service’s logs
- `journalctl -f` — follow system logs live
- `journalctl -xe` — recent errors with explanations
- `journalctl -p err -b` — errors since the last boot
- `dmesg` — kernel messages
- `dmesg | tail` — last kernel messages, handy after plugging in hardware
- `dmesg -w` — watch kernel messages live

## 12. Packages

Keeping Kali updated and installing the right packages is half the job, and knowing how to repair a broken install saves hours.

- `apt update` — refresh the package list
- `apt upgrade` — upgrade installed packages
- `sudo apt full-upgrade` — upgrade and handle changed dependencies
- `apt search name` — search for a package
- `apt show name` — details about a package
- `sudo apt install name` — install a package
- `sudo apt remove name` — remove a package
- `sudo apt autoremove` — clean up unused dependencies
- `sudo apt clean` — clear the downloaded package cache
- `sudo apt --fix-broken install` — repair broken packages
- `sudo apt update --fix-missing` — retry when updates fail partway
- `dpkg -l` — list installed packages
- `dpkg -L pkg` — list files a package installed
- `dpkg -S /path/to/file` — find which package owns a file
- `sudo dpkg -i file.deb` — install a downloaded .deb
- `sudo dpkg --configure -a` — finish an interrupted install
- `pip install packagename` — install a Python package
- `pip list` — list installed Python packages
- `pipx install tool` — install a Python tool in its own environment

## 13. Disk, memory and mounts

Full disks and low memory cause strange failures. Check space and memory first, before blaming the tool.

- `df -h` — disk space, human readable
- `df -h /` — free space on the main disk
- `df -T` — disk space with filesystem type
- `df -i` — inode usage, check this when the disk looks free but is full
- `du -sh dir` — size of a directory
- `du -sh * | sort -h` — folder sizes, smallest to largest
- `du -h --max-depth=1 | sort -h` — which folders use the most space
- `ncdu` — interactive disk usage viewer
- `free -h` — memory in use and free
- `swapon --show` — show swap space
- `lsblk` — list disks and partitions
- `fdisk -l` — detailed partition table
- `mount /path /path` — mount a device (`mount device mountpoint`)
- `mount -a` — mount everything in `/etc/fstab`
- `umount /mnt` — unmount (fixed: the command is `umount`)

## 14. Archives, compression and backups

Archives carry tool downloads, evidence and backups. These commands pack, unpack and verify them.

- `tar -cvf archive.tar dir` — create a tar
- `tar -xvf archive.tar` — extract a tar
- `tar -tvf archive.tar` — list a tar’s contents
- `tar -zcvf archive.tar.gz dir` — create a gzip tar
- `tar -zxvf archive.tar.gz` — extract a gzip tar
- `tar -xzf file.tar.gz -C /path` — extract into a chosen folder
- `tar -czf backup_$(date +%F).tar.gz dir` — compressed backup with today’s date in the name
- `gzip file` — compress a file
- `gzip -d file.gz` — decompress
- `gunzip file.gz` — decompress
- `zip -r archive.zip dir` — create a zip
- `zip -r backup.zip dir -x '*.log'` — zip a folder and skip log files
- `zip -e secure.zip file` — password-protected zip
- `unzip archive.zip` — extract a zip
- `unzip archive.zip -d folder` — extract into a folder
- `unzip -l archive.zip` — list a zip’s contents
- `7z a archive.7z dir` — create a 7z archive
- `7z x archive.7z` — extract a 7z archive
- `sha256sum file` — checksum to verify a download
- `sha256sum -c file.sha256` — check against a checksum file
- `md5sum file` — older checksum

## 15. Networking

The network is where most security work happens. I split these into four groups: interfaces and routes, connectivity tests, DNS lookups, and downloads and web requests.

### Interfaces and routes

- `ip a` / `ip addr` — show IP addresses
- `ip -br a` — compact list of interfaces and IPs
- `ip link` — show network interfaces
- `ip route` — show routing table
- `ip route get 8.8.8.8` — which interface and gateway are used
- `ip neigh` — show ARP/neighbor table
- `ifconfig` — show interfaces (older tool)
- `ifconfig eth0 up` / `ifconfig eth0 down` — enable or disable an interface
- `arp -a` — show ARP table
- `route -n` — show routing table
- `netstat -tulnp` — listening ports with programs
- `ss -tulnp` — same, newer tool
- `ss -tulnp | grep :80` — check what is listening on a port
- `nmcli device wifi list` — list nearby Wi-Fi networks
- `nmcli device wifi connect NAME password PASS` — connect to Wi-Fi
- `nmcli connection show` — list saved networks
- `iwconfig` — wireless interface info
- `resolvectl status` — show DNS servers in use
- `sudo systemctl restart NetworkManager` — first fix to try when networking breaks

### Testing connectivity

- `ping hostname` — test connectivity
- `ping -c 4 hostname` — send 4 pings only (fixed)
- `ping -c 4 8.8.8.8` — test internet access without DNS
- `traceroute hostname` — show the path to a host
- `mtr host` — live traceroute and ping combined
- `nc -zv host 80` — check if a port is open
- `nc host port` — connect to a port with netcat
- `nc -lvp 4444` — listen on port 4444 with netcat
- `tcpdump -i eth0` — capture packets on eth0
- `sudo iftop` — live bandwidth per connection

### DNS lookups

- `dig domain` — DNS lookup
- `dig +short domain` — DNS lookup, answer only
- `nslookup domain` — DNS lookup
- `host domain` — simple DNS lookup
- `whois domain` — domain registration info

### Downloads and web requests

- `curl url` — fetch a URL
- `curl -s url` — fetch quietly, without the progress bar
- `curl -L url` — follow redirects
- `curl -I URL` — show only response headers
- `curl -o filename url` — save under a chosen name
- `curl -O URL` — save using the remote file name
- `curl -X POST -d 'a=1' url` — send a POST request
- `curl ifconfig.me` — show your public IP
- `curl wttr.in` — weather report in the terminal
- `wget url` — download a file
- `wget -O name url` — download under a chosen name
- `wget -c url` — resume an interrupted download
- `wget -r url` — download recursively
- `python3 -m http.server 8000` — share the current folder over HTTP on port 8000

## 16. SSH, SCP and FTP

Remote access and file transfer run on SSH. These commands cover logins, keys, tunnels and copying files.

- `ssh username@hostip` — connect to a host
- `ssh -p port user@host` — connect on a custom port
- `ssh -i key.pem user@host` — connect with a key file
- `ssh -L 8080:localhost:80 user@host` — forward a remote port to your machine
- `ssh -D 1080 user@host` — SOCKS proxy through SSH
- `ssh-keygen -t rsa -b 4096` — generate an SSH key (fixed: 4096, not 4086)
- `ssh-add key` — add a key to the SSH agent
- `ssh-copy-id user@host` — install your key so you stop typing passwords
- `cat ~/.ssh/authorized_keys` — keys allowed to log in here
- `scp filename user@host:/path/file` — copy a file to a host
- `scp user@host:/path/file filename` — copy a file from a host
- `scp -r dir user@host:/path` — copy a whole folder
- `scp -P 2222 file user@host:` — copy over a custom SSH port
- `sftp user@host` — interactive secure file transfer
- `ftp ip` — connect to FTP
- `ftp` login — username `anonymous`, any password, for anonymous access

Put this in `~/.ssh/config` so `ssh box` replaces the long command:

```
Host box
    HostName 192.168.1.50
    User kaal
    Port 22
    IdentityFile ~/.ssh/id_rsa
```

## 17. Firewall

A firewall rule is one line, and one wrong line can lock you out. Check the status before you change anything.

- `ufw status` — show status
- `ufw status verbose` — show status with details
- `ufw enable` — turn the firewall on
- `ufw disable` — turn the firewall off
- `ufw allow 22` — allow SSH
- `ufw allow 22/tcp` — allow a port on a protocol
- `ufw allow 80/tcp` — allow HTTP
- `ufw allow 443/tcp` — allow HTTPS
- `ufw deny 23` — block Telnet
- `ufw allow from 192.168.1.0/24` — allow a whole subnet
- `ufw allow from IP to any port 22` — allow one IP on port 22
- `ufw delete allow 80` — remove a rule
- `ufw reset` — remove all rules
- `iptables -L` — list firewall rules

## 18. Shell, variables and history

The shell itself has shortcuts for variables, history and aliases that make every other command faster.

- `echo $HOME` — home directory
- `echo $PATH` — command search path
- `echo $USER` — current user
- `echo $SHELL` — current shell
- `echo $HOSTNAME` — hostname
- `echo $?` — exit code of the last command (0 means success)
- `echo $$` — PID of the current shell
- `export VAR=value` — set a variable for this session
- `export PATH=$PATH:~/bin` — add a folder to your command path
- `unset VAR` — remove a variable
- `env | grep word` — search environment variables
- `source ~/.bashrc` — reload the shell config
- `source filename` — run a script in the current shell
- `alias ll='ls -ls'` — create a shortcut (fixed: no space before `=`)
- `alias` — list all aliases
- `unalias ll` — remove an alias
- `history` — show command history
- `history -c` — clear history
- `history | grep word` — find an old command by keyword
- `cat ~/.bash_history` — read saved history
- `!!` — repeat the last command
- `sudo !!` — repeat the last command with sudo
- `!$` — reuse the last argument of the previous command
- `clear` — clear the screen
- `reset` — fix a broken terminal
- `exit` / `logout` — close the shell or session

## 19. Pipes, redirection and chaining

Pipes and redirection turn small commands into powerful one-liners. Learn these and everything else gets easier.

- `|` — pipe: send the output of one command into another
- `command1 && command2` — run the second only if the first succeeds
- `command1 || command2` — run the second only if the first fails
- `command1 ; command2` — run both, one after the other
- `command > file` — save output to a file (overwrites)
- `command >> file` — append output to a file
- `command 2> errors.txt` — save only the error messages
- `command > out.txt 2>&1` — save output and errors together
- `command 2>/dev/null` — hide error messages
- `echo $(date)` — use a command’s output inside another command
- `command | tee file` — see the output and save it at the same time

## 20. Scheduling, power and time

For anything that must run later, run on repeat, or shut the machine down on time.

- `crontab -e` — edit your scheduled jobs
- `crontab -l` — list your jobs
- `crontab -r` — remove all your jobs
- `crontab -u user -l` — list another user’s jobs
- `sleep 5` — pause for 5 seconds
- `sleep 60 && command` — run a command after a minute
- `shutdown now` — power off immediately
- `shutdown -r now` — restart immediately
- `shutdown +10` — power off in 10 minutes
- `shutdown -c` — cancel a scheduled shutdown
- `reboot` / `poweroff` — restart or shut down

## 21. tmux

`tmux` keeps long scans and sessions alive when your connection drops.

- `tmux` — start a terminal multiplexer for splits and sessions
- `tmux new -s name` — start a named session that survives disconnects
- `tmux ls` — list sessions
- `tmux attach -t name` — reattach to a session
- `Ctrl+B` then `%` — split vertically
- `Ctrl+B` then double quote — split horizontally
- `Ctrl+B` then arrow keys — move between panes
- `Ctrl+B` then `d` — detach from tmux

## 22. Git

Version control for tools, scripts and notes.

- `git clone url` — download a repository
- `git clone --depth 1 url` — quick shallow clone
- `git status` — show changed files
- `git add file` — stage a file
- `git add .` — stage everything
- `git commit -m 'message'` — commit with a message
- `git commit -am 'message'` — stage tracked files and commit in one step
- `git push` — upload commits
- `git pull` — get the latest changes
- `git diff` — show unstaged changes
- `git diff --staged` — see what is about to be committed
- `git log --oneline -10` — last 10 commits, compact
- `git checkout -b name` — create and switch to a branch
- `git restore file` — discard changes to a file
- `git stash` / `git stash pop` — shelve changes and bring them back
- `git remote -v` — show remote URLs

## 23. Docker

Containers are an easy way to run a tool or a lab without touching the host.

- `docker ps` — running containers
- `docker ps -a` — all containers
- `docker images` — list images
- `docker run -it image bash` — start an interactive container
- `docker exec -it name bash` — open a shell in a running container
- `docker logs name` — show container logs
- `docker stop name` — stop a container
- `docker rm name` — remove a container

## 24. Python and shell scripting

Virtual environments stop Python tools from fighting each other, and small shell scripts automate the boring parts.

- `python3 -m venv venv` — create a virtual environment.
- `source venv/bin/activate` — activate it
- `deactivate` — leave the virtual environment
- `#!/bin/bash` — first line of a script, chooses the shell
- `chmod +x script.sh` — make the script runnable
- `./script.sh` — run it
- `for i in $(seq 1 5); do echo $i; done` — loop over numbers
- `for f in *.txt; do echo $f; done` — loop over files
- `while read line; do echo $line; done < file` — loop over the lines of a file
- `read -p 'Name: ' name` — ask the user for input
- `if [ -f file ]; then echo yes; fi` — test whether a file exists
- `$1`, `$2`, `$@` — script arguments

## 25. Keyboard shortcuts

Shortcuts save more time than any single command. These are the ones I use constantly in the terminal and in nano.

Terminal (bash and zsh):

- `Ctrl+A` — jump to the start of the line
- `Ctrl+E` — jump to the end of the line
- `Ctrl+B` / `Ctrl+F` — move back or forward one character
- `Ctrl+Left` / `Ctrl+Right` — move by word
- `Alt+B` / `Alt+F` — move one word back or forward
- `Ctrl+U` — delete from the cursor to the start of the line
- `Ctrl+K` — delete from the cursor to the end of the line
- `Ctrl+W` — delete the word before the cursor
- `Ctrl+Y` — paste what you just cut with `Ctrl+U`, `Ctrl+K` or `Ctrl+W`
- `Ctrl+T` — swap the two characters before the cursor (fixes typos)
- `Ctrl+X Ctrl+E` — edit the current command in your editor
- `Ctrl+L` — clear the screen
- `Ctrl+C` — stop (kill) the running command
- `Ctrl+Z` — suspend the process (resume with `fg`)
- `Ctrl+D` — close the shell on an empty line
- `Ctrl+S` / `Ctrl+Q` — pause and resume terminal output (use `Ctrl+Q` if the terminal looks frozen)
- `Tab` — autocomplete
- `Ctrl+R` — fzf history search
- `Ctrl+Shift+C` / `Ctrl+Shift+V` — copy and paste in the terminal
- `Ctrl+Shift+T` — new tab (terminals that support tabs)
- `Ctrl+Shift+Enter` — depends on your terminal or i3 setup

Nano:

- `Alt+\` — go to the start of the file
- `Ctrl+K` — cut the current line
- `Ctrl+6` — start selecting text (set mark)
- `Alt + /`  End of the file

## 26. Wordlist paths

Paths to the wordlists that ship with Kali. Use them only for authorized testing.

- `/usr/share/wordlists/rockyou.txt` — the famous password list
- `/usr/share/wordlists/dirb/common.txt` — small directory list
- `/usr/share/wordlists/dirb/big.txt` — bigger directory list
- `/usr/share/wordlists/dirbuster/directory-list-2.3-medium.txt` — medium directory list
- `/usr/share/seclists/Usernames/top-usernames-shortlist.txt` — common usernames
- `/usr/share/seclists/Passwords/Common-Credentials/10k-most-common.txt` — 10k common passwords
- `/usr/share/seclists/Discovery/DNS/subdomains-top1million-5000.txt` — subdomain list

## 27. Handy extras and aliases

A few small tools and aliases that do not fit anywhere else but make the day smoother.

- `bc -l` — command-line calculator
- `seq 1 10` — print numbers 1 to 10
- `shuf -n 1 file` — pick a random line
- `xclip -sel clip` — copy piped text to the clipboard (`command | xclip -sel clip`)
- `xdg-open file_or_url` — open with the default app

Aliases worth adding to `~/.zshrc`:

```
alias ll='ls -lah'
alias ..='cd ..'
alias ...='cd ../..'
alias update='sudo apt update && sudo apt full-upgrade -y'
alias ports='ss -tulnp'
alias myip='curl -s ifconfig.me'
alias gs='git status'
alias gp='git pull'
alias cat='batcat'
alias fd='fdfind'
```

Reload with `source ~/.zshrc`.

## 28. Quick reference tables

Small tables I keep checking: permission numbers, ports, subnets, exit codes and where things live on a Linux system.

### Permission numbers (r=4, w=2, x=1)

| Permission  | Value | On a file           | On a folder                    |
| ----------- | ----- | ------------------- | ------------------------------ |
| r (read)    | 4     | view the contents   | list the contents              |
| w (write)   | 2     | change the contents | create and delete files inside |
| x (execute) | 1     | run it as a program | enter it with `cd`             |

Add the values for each person: `rwx` = 4+2+1 = 7, `rw-` = 4+2 = 6, `r-x` = 4+1 = 5, `r--` = 4.

| Number | Symbol | Meaning                 |
| ------ | ------ | ----------------------- |
| 0      | `---`  | no access               |
| 1      | `--x`  | execute only            |
| 2      | `-w-`  | write only              |
| 3      | `-wx`  | write and execute       |
| 4      | `r--`  | read only               |
| 5      | `r-x`  | read and execute        |
| 6      | `rw-`  | read and write          |
| 7      | `rwx`  | read, write and execute |

A mode has three digits, in this order: owner, group, others.

| Mode  | Symbol      | Typical use                                  |
| ----- | ----------- | -------------------------------------------- |
| `777` | `rwxrwxrwx` | everyone has full access (avoid)             |
| `755` | `rwxr-xr-x` | scripts, programs and folders                |
| `750` | `rwxr-x---` | owner and group only                         |
| `700` | `rwx------` | private folder or script                     |
| `644` | `rw-r--r--` | normal files                                 |
| `640` | `rw-r-----` | config files the group may read              |
| `600` | `rw-------` | private files, required for SSH private keys |
| `400` | `r--------` | read-only private key                        |

Symbolic form of `chmod`: who is `u` (owner), `g` (group), `o` (others) or `a` (all). The operator is `+` (add), `-` (remove) or `=` (set exactly).

| Command                    | Result                      |
| -------------------------- | --------------------------- |
| `chmod u+x file`           | owner can execute           |
| `chmod go-w file`          | group and others lose write |
| `chmod a+r file`           | everyone can read           |
| `chmod u=rwx,g=rx,o= file` | same as `750`               |

### Special permission bits

| Bit    | Number | Effect                                                                            |
| ------ | ------ | --------------------------------------------------------------------------------- |
| SUID   | `4000` | the file runs with its owner’s rights (`chmod u+s file`)                          |
| SGID   | `2000` | the file runs with its group’s rights, or new files in a folder inherit the group |
| Sticky | `1000` | in a folder, only a file’s owner can delete it (like `/tmp`)                      |

Use them with the three digits, for example `chmod 4755 file`. Find SUID files with `find / -perm -4000`.

### First character of `ls -l`

| Character | Type             |
| --------- | ---------------- |
| `-`       | regular file     |
| `d`       | directory        |
| `l`       | symbolic link    |
| `c`       | character device |
| `b`       | block device     |
| `s`       | socket           |
| `p`       | named pipe       |

### Linux directory map

| Path                    | What lives there                                |
| ----------------------- | ----------------------------------------------- |
| `/`                     | root of the whole filesystem                    |
| `/home`                 | user home folders                               |
| `/root`                 | home folder of the root user                    |
| `/etc`                  | system configuration files                      |
| `/var/log`              | log files                                       |
| `/var/www`              | web server files                                |
| `/tmp`                  | temporary files, writable by everyone           |
| `/usr/bin`, `/usr/sbin` | installed programs                              |
| `/bin`, `/sbin`         | essential programs                              |
| `/opt`                  | optional third-party software                   |
| `/boot`                 | kernel and bootloader                           |
| `/dev`                  | device files                                    |
| `/proc`                 | live information about processes and the kernel |
| `/sys`                  | hardware and kernel interface                   |
| `/mnt`, `/media`        | mount points for disks and USB drives           |
| `/lib`, `/lib64`        | shared libraries                                |

### Important files

| File                                | Purpose                                                                 |
| ----------------------------------- | ----------------------------------------------------------------------- |
| `/etc/passwd`                       | user accounts                                                           |
| `/etc/shadow`                       | password hashes, readable by root only                                  |
| `/etc/group`                        | groups                                                                  |
| `/etc/sudoers`                      | sudo rules, edit with `sudo visudo`                                     |
| `/etc/hosts`                        | local name resolution                                                   |
| `/etc/resolv.conf`                  | DNS servers                                                             |
| `/etc/fstab`                        | filesystems mounted at boot                                             |
| `/etc/ssh/sshd_config`              | SSH server settings                                                     |
| `/etc/crontab`                      | system-wide cron jobs                                                   |
| `/etc/os-release`                   | distribution information                                                |
| `/var/log/auth.log`                 | logins and sudo use (needs rsyslog on Kali, otherwise use `journalctl`) |
| `~/.bashrc`, `~/.zshrc`             | shell settings for your user                                            |
| `~/.ssh/authorized_keys`            | keys allowed to log in as you                                           |
| `~/.ssh/known_hosts`                | hosts you have connected to                                             |
| `~/.bash_history`, `~/.zsh_history` | command history                                                         |

### Standard streams

| Number | Name   | Meaning                      |
| ------ | ------ | ---------------------------- |
| 0      | stdin  | input, normally the keyboard |
| 1      | stdout | normal output                |
| 2      | stderr | error messages               |

### Exit codes (check with `echo $?`)

| Code | Meaning                                      |
| ---- | -------------------------------------------- |
| 0    | success                                      |
| 1    | general error                                |
| 2    | wrong use of a command or bad arguments      |
| 126  | found but not executable (check permissions) |
| 127  | command not found                            |
| 130  | stopped with `Ctrl+C`                        |
| 137  | killed with SIGKILL, often out of memory     |

### Common signals

| Signal  | Number | Meaning                               |
| ------- | ------ | ------------------------------------- |
| SIGHUP  | 1      | terminal closed, or reload the config |
| SIGINT  | 2      | interrupt (`Ctrl+C`)                  |
| SIGKILL | 9      | force kill, cannot be ignored         |
| SIGTERM | 15     | polite stop, the default for `kill`   |
| SIGCONT | 18     | resume a stopped process              |
| SIGSTOP | 19     | pause, cannot be ignored              |
| SIGTSTP | 20     | suspend (`Ctrl+Z`)                    |

### Cron schedule format

Order of the five fields: minute, hour, day of month, month, day of week, then the command.

|   |   |
|---|---|
|Field|Allowed values|
|minute|0 to 59|
|hour|0 to 23|
|day of month|1 to 31|
|month|1 to 12|
|day of week|0 to 7 (0 and 7 are Sunday)|

|   |   |
|---|---|
|Schedule|Runs|
|`*/5 * * * *`|every 5 minutes|
|`0 2 * * *`|every day at 02:00|
|`30 6 * * 1`|every Monday at 06:30|
|`0 0 1 * *`|on the 1st of every month at midnight|
|`@reboot`|once at every boot|

### tar flags

|   |   |
|---|---|
|Flag|Meaning|
|`c`|create an archive|
|`x`|extract an archive|
|`t`|list the contents|
|`v`|show files as they are processed|
|`f`|archive file name (keep it last)|
|`z`|gzip compression (`.tar.gz`)|
|`j`|bzip2 compression (`.tar.bz2`)|
|`J`|xz compression (`.tar.xz`)|
|`C`|extract into another folder|

### Wildcards

|   |   |
|---|---|
|Pattern|Matches|
|`*`|any number of characters (`*.txt`)|
|`?`|exactly one character (`file?.txt`)|
|`[abc]`|one of the listed characters|
|`[0-9]`|one character in a range|
|`{a,b}`|each listed option (`file.{txt,bak}`)|

### Common ports

|   |   |
|---|---|
|Port|Service|
|20, 21|FTP|
|22|SSH|
|23|Telnet|
|25|SMTP|
|53|DNS|
|80|HTTP|
|110|POP3|
|111|rpcbind|
|139, 445|SMB|
|143|IMAP|
|161|SNMP (UDP)|
|389|LDAP|
|443|HTTPS|
|1433|Microsoft SQL Server|
|3306|MySQL|
|3389|RDP|
|5432|PostgreSQL|
|5900|VNC|
|8080|alternative HTTP|

### Subnet cheat sheet

|       |                 |              |
| ----- | --------------- | ------------ |
| CIDR  | Netmask         | Usable hosts |
| `/8`  | 255.0.0.0       | 16,777,214   |
| `/16` | 255.255.0.0     | 65,534       |
| `/24` | 255.255.255.0   | 254          |
| `/25` | 255.255.255.128 | 126          |
| `/26` | 255.255.255.192 | 62           |
| `/27` | 255.255.255.224 | 30           |
| `/28` | 255.255.255.240 | 14           |
| `/29` | 255.255.255.248 | 6            |
| `/30` | 255.255.255.252 | 2            |

|                  |                                  |
| ---------------- | -------------------------------- |
| Range            | Use                              |
| `10.0.0.0/8`     | private network                  |
| `172.16.0.0/12`  | private network                  |
| `192.168.0.0/16` | private network                  |
| `127.0.0.0/8`    | loopback (this machine)          |
| `169.254.0.0/16` | link-local, used when DHCP fails |

### HTTP status codes

|   |   |
|---|---|
|Code|Meaning|
|200|OK|
|301|moved permanently|
|302|temporary redirect|
|400|bad request|
|401|login required|
|403|forbidden, no permission|
|404|not found|
|500|server error|
|502|bad gateway|
|503|service unavailable|

## Final thoughts

You do not need to memorize all of this. Learn a few commands each week, use them on real tasks in a lab or VM, and come back here when you forget a flag. Over time the terminal stops feeling like a wall of text and starts feeling like a toolbox.

If this list helped you, bookmark it and share it with someone who is starting out on Kali Linux.
