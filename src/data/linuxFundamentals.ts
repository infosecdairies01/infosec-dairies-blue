import type { LessonContent } from "./lessonContent";
import type { QuizData, QuizQuestion } from "./quizData";

const courseId = "linux-fundamentals";

const lesson = (
  id: string,
  title: string,
  content: string,
  keyTakeaways: string[],
  practicalExercise?: LessonContent["practicalExercise"],
): LessonContent => ({ id, courseId, title, content, keyTakeaways, practicalExercise });

export const linuxFundamentalsLessons: LessonContent[] = [
  lesson("linux-1.1", "Linux in Cybersecurity", `# Linux in Cybersecurity

Linux is an operating-system family used on servers, cloud workloads, security appliances, analyst workstations, and embedded devices. Security teams encounter it while reviewing logs, validating a service, investigating a host, or operating defensive tools.

## The parts you will meet

- The **kernel** manages hardware, memory, processes, and devices.
- A **distribution** packages the kernel with software, configuration, and update tools. Ubuntu, Debian, and Red Hat Enterprise Linux are examples.
- A **shell** accepts commands and starts programs. Bash is common, but it is not the operating system itself.
- A **service** is a background program managed by the host, often through systemd.

Commands and paths may vary by distribution. Debian-based systems commonly use APT and may log authentication events to \`/var/log/auth.log\`; Red Hat-based systems commonly use DNF and journald. Always identify the host before following a platform-specific procedure.

## A defensive analyst's perspective

Linux knowledge helps answer practical questions: which account ran a process, what file changed, which service owns a listening port, and when an authentication event occurred. Prefer collecting context and using authorized, read-only checks before changing a host.`, ["Linux is a family of operating systems used across servers and security tooling.", "The kernel, distribution, shell, and services are different layers.", "Distribution differences matter when choosing package tools and log locations.", "Analysts should establish host context before making changes."]),
  lesson("linux-1.2", "Terminal Orientation and Safe Habits", `# Terminal Orientation and Safe Habits

A terminal is a text interface to the shell. A command typically has a program, options, and arguments:


\`\`\`bash
command [options] [arguments]
\`\`\`

Start with context and low-risk inspection:

\`\`\`bash
whoami
id
pwd
uname -a
\`\`\`

Read a command's manual with \`man command\`, or try \`command --help\`. Use \`history\` thoughtfully: it can contain sensitive paths or arguments, so do not copy it into tickets without review.

## Before running a command

1. Confirm the host and account.
2. Read the command and its target path; understand whether it reads or changes data.
3. Be cautious with \`sudo\`, wildcards, recursive options, and commands copied from untrusted sources.
4. Prefer a disposable practice directory and avoid experimenting on production systems.

This course uses inspection and a user-owned practice folder. Do not run unfamiliar commands with elevated privileges just to see what they do.`, ["A shell command combines a program with options and arguments.", "Use help pages to verify syntax before relying on a command.", "Treat sudo, wildcards, and recursive changes as high-impact choices.", "Practice in an authorized, disposable directory."]),
  lesson("linux-1.3", "Getting Help and Identifying the Host", `# Getting Help and Identifying the Host

The same task can have different commands or log paths on different systems. Capture enough context to choose the right documentation and procedure.

\`\`\`bash
cat /etc/os-release
uname -r
printf 'User: '; whoami
printf 'Directory: '; pwd
\`\`\`

\`/etc/os-release\` identifies the distribution and release. \`uname -r\` reports the running kernel version. They answer different questions: a distribution can ship a kernel version that differs from the newest upstream release.

For a command, \`type -a command\` can show which executable or shell alias will run. \`command --help\` and the manual page explain available options. Prefer vendor documentation for distribution-specific administration steps.

## Practical exercise: host orientation

Use the read-only commands above in a permitted lab VM. Record the distribution, kernel release, current account, and working directory. Do not include hostnames, usernames, or other sensitive details in public notes.`, ["Use /etc/os-release for distribution identity and uname for the running kernel.", "Check which executable will run when a command name is ambiguous.", "Prefer official documentation for distribution-specific tasks.", "Keep identifying host details out of public notes."], {
    title: "Host Orientation Checklist",
    description: "Collect basic context from an authorized Linux lab without changing the system.",
    steps: ["Run cat /etc/os-release and note the distribution name.", "Run uname -r and record the kernel release.", "Run id and pwd to capture the current account and working directory.", "Use man id or id --help to check what the account output means."],
    labScenario: "You have been asked to triage a Linux VM, but the ticket does not identify its distribution or current operator.",
    labQuestions: [
      { id: "linux-lab-1a", question: "Which command identifies the distribution release?", answer: "cat /etc/os-release", hint: "Look for a standard file under /etc." },
      { id: "linux-lab-1b", question: "Which command reports the running kernel release?", answer: "uname -r", hint: "The uname command reports system identity details." },
    ],
  }),

  lesson("linux-2.1", "Filesystem Layout and Absolute Paths", `# Filesystem Layout and Absolute Paths

Linux presents files beneath one directory tree rooted at \`/\`. A path beginning with \`/\` is absolute; a relative path is interpreted from the current working directory.

| Path | Common purpose |
| --- | --- |
| \`/etc\` | System-wide configuration |
| \`/home\` | Regular users' home directories |
| \`/var/log\` | Many traditional log files |
| \`/tmp\` | Temporary files; local cleanup policy applies |
| \`/usr\` | Many applications and shared resources |
| \`/proc\` | Virtual view of kernel and process information |

Use \`pwd\` to print the current directory and \`ls -la\` to list entries, including hidden names. The names \`..\` and \`.\` mean parent and current directory. Paths are case-sensitive on typical Linux filesystems.

An apparent file can be a symbolic link, a mounted filesystem, or a virtual kernel view. Check the target and filesystem context before assuming it is ordinary disk data.`, ["All normal Linux paths descend from the root directory /.", "Absolute paths begin with /; relative paths depend on the current directory.", "Common directories have conventional roles, but local systems can differ.", "Hidden names and symbolic links can affect what a listing appears to show."]),
  lesson("linux-2.2", "Finding Files and Reading Metadata", `# Finding Files and Reading Metadata

Use narrow searches and inspect results before acting on them.

\`\`\`bash
find ~/linux-lab -type f -name '*.log' -print
stat ~/linux-lab/sample.log
file ~/linux-lab/sample.log
\`\`\`

\`find\` walks a chosen tree; starting at a small, authorized directory is faster and safer than searching the entire host. Quote wildcard patterns so the command receives the pattern itself. \`stat\` reports metadata such as owner, mode, size, and timestamps. \`file\` inspects content signatures and does not rely only on a filename extension.

Timestamps need interpretation: modified time, access time, and metadata-change time are not interchangeable. Time-zone settings, clock drift, and collection methods can complicate timelines. Preserve the original value and record the source and time zone when documenting evidence.

Do not use a search result as a reason to open or execute a file. First confirm that you are authorized and that the file is within the investigation scope.`, ["Limit file searches to the smallest authorized directory.", "stat shows metadata; file identifies likely content type.", "A filename extension does not prove what a file contains.", "Record timestamp source and time zone when building a timeline."]),
  lesson("linux-2.3", "Directories, Links, and Mounts", `# Directories, Links, and Mounts

Directories organize names and permissions; they do not necessarily contain file data on the same filesystem. A mount attaches another filesystem into the directory tree.

\`\`\`bash
df -h
findmnt
ls -ld /var/log
readlink -f /path/to/observed-link
\`\`\`

\`df -h\` summarizes mounted filesystem capacity. \`findmnt\` shows mount relationships. A symbolic link points to another path, while a hard link is another directory entry for the same underlying file object. These distinctions matter when confirming where evidence resides or whether a path leads outside the expected area.

## Practical exercise: locate a lab report

Create a small practice tree under your home directory, add a text file, then use \`find\`, \`stat\`, and \`readlink\` on the lab files. Avoid creating links to sensitive or system files.`, ["Mounts attach filesystems at locations inside the root tree.", "Symbolic links point to paths and may lead somewhere unexpected.", "df and findmnt provide different views of filesystem use and layout.", "Inspect paths before following them during an investigation."], {
    title: "Filesystem Context Check",
    description: "Practice checking file location, metadata, and mounts in a user-owned lab directory.",
    steps: ["Create ~/linux-lab/files and a text file named note.txt inside it.", "Use find ~/linux-lab -type f -print to list the practice files.", "Run stat on note.txt and identify its owner, mode, and size.", "Run df -h and findmnt to compare the file tree with mounted filesystems."],
    labScenario: "A ticket references a file path that may be a symbolic link or may sit on a separate mounted volume.",
    labQuestions: [
      { id: "linux-lab-2a", question: "Which command can show where a filesystem is mounted?", answer: "findmnt", hint: "Its name describes finding mount points." },
      { id: "linux-lab-2b", question: "Which command displays a file's owner, mode, and timestamps?", answer: "stat", hint: "It reports filesystem metadata." },
    ],
  }),

  lesson("linux-3.1", "Viewing Files and Working with Text", `# Viewing Files and Working with Text

Analysts often begin with a small, relevant slice of a text file rather than dumping a large file to the terminal.

\`\`\`bash
head -n 20 sample.log
tail -n 50 sample.log
less sample.log
wc -l sample.log
\`\`\`

Use \`less\` for interactive viewing and press \`q\` to leave. \`head\` and \`tail\` select the beginning or end. \`wc -l\` counts lines, which is useful for estimating volume but does not indicate whether the records are complete or unique.

Text tools are not substitutes for understanding the format. A space-delimited command can misread quoted fields; structured JSON or CSV may need a format-aware parser. Preserve the source file and work from a copy when transformation is necessary.`, ["Use head, tail, and less to inspect a bounded part of a text file.", "Line counts measure volume, not uniqueness or completeness.", "Choose tools that understand the file format.", "Preserve source data when transforming investigative records."]),
  lesson("linux-3.2", "Search, Filter, and Summarize", `# Search, Filter, and Summarize

Pipes pass one command's output to another command. This supports a readable sequence of focused operations.

\`\`\`bash
grep -n 'Failed password' auth.log | head -n 20
cut -d ' ' -f 1-3 auth.log | sort | uniq -c
\`\`\`

The examples are useful for basic text, but log formats vary. A naive delimiter can split a quoted message incorrectly; always spot-check the output against original records. Add \`-i\` to \`grep\` only when case-insensitive matching is intended. Use \`grep -F\` when a search term should be treated literally rather than as a regular expression.

Shell quoting controls how spaces, wildcards, and special characters are interpreted. Quote a path with spaces. Before redirecting output with \`>\`, remember it overwrites the destination; \`>>\` appends. For evidence work, avoid redirecting over the source file.`, ["Pipes connect small commands into a reviewable analysis flow.", "Check whether a delimiter-based summary fits the log's actual format.", "Use literal matching when regular-expression behavior is not intended.", "Redirection can overwrite files; protect original evidence."]),
  lesson("linux-3.3", "Build a Safe Log Summary", `# Build a Safe Log Summary

Start by identifying the source, format, and time range. Then create a separate working copy in a user-owned lab directory and keep the original unchanged.

\`\`\`bash
mkdir -p ~/linux-lab/reports
cp sample.log ~/linux-lab/reports/sample-working.log
grep -F 'Failed password' ~/linux-lab/reports/sample-working.log | head -n 20
\`\`\`

If the log contains one event per line and a stable field layout, tools such as \`awk\`, \`cut\`, \`sort\`, and \`uniq\` can help summarize it. Validate the field positions with several original lines before trusting a count. Keep the command used, input file, time window, and known limitations with the result.

## Practical exercise: authentication-event review

Use a training log or an approved sample file. Search for failed logins, inspect a few full records, and summarize the source addresses only if the fields are unambiguous. Do not treat repeated failures alone as proof of compromise.`, ["Identify the log format and time range before summarizing records.", "Work from a copy and preserve the original source.", "Validate field positions and summary results against raw events.", "Repeated failed logins are a signal for investigation, not proof by themselves."], {
    title: "Authentication Log Summary",
    description: "Create a small, reproducible summary from an approved training log without modifying the source.",
    steps: ["Create ~/linux-lab/reports and copy the supplied training log there.", "Use grep -F to locate the exact failed-login phrase in the copy.", "Review several complete matching records with less or head.", "Write down the file, time range, search phrase, and any format limitations."],
    labScenario: "A help-desk report mentions repeated failed SSH logins. You need a first-pass summary from an authorized training log.",
    labQuestions: [
      { id: "linux-lab-3a", question: "Why should you inspect full matching records before counting fields?", answer: "To validate the log format and field positions", hint: "A text delimiter can split fields differently than expected." },
      { id: "linux-lab-3b", question: "Should repeated failures alone be reported as confirmed compromise?", answer: "No, they are a signal that needs corroboration", hint: "An event needs context before you conclude impact." },
    ],
  }),

  lesson("linux-4.1", "Users, Groups, and Account Context", `# Users, Groups, and Account Context

Linux associates processes and files with user and group identities. A process normally inherits the identity of the account that started it, unless a controlled privilege transition occurs.

\`\`\`bash
whoami
id
getent passwd analyst
getent group security
\`\`\`

\`id\` shows the current user ID and group memberships. \`getent\` queries configured account sources, which can include local files and directory services. The local \`/etc/passwd\` file contains account metadata but not password hashes; password hashes are protected separately and should not be read or copied as a routine check.

Accounts such as \`root\` are highly privileged. Service accounts should generally be limited to the access and login capability needed by their service. Review whether an account is expected before treating its presence as suspicious.`, ["Linux file access depends on user and group identities.", "id summarizes the current account's numeric and group context.", "getent can include directory-backed identities, not only local files.", "Do not collect password hashes when ordinary account metadata is sufficient."]),
  lesson("linux-4.2", "Permissions, Ownership, and Least Privilege", `# Permissions, Ownership, and Least Privilege

For each file or directory, Linux permissions describe access for the owner, the owning group, and everyone else. The common letters are \`r\` (read), \`w\` (write), and \`x\` (execute; for directories, search/traverse).

\`\`\`bash
ls -l report.txt
chmod 600 report.txt
stat report.txt
\`\`\`

In \`chmod 600\`, the owner receives read/write access and group/others receive none. Apply mode changes only to a file you own in a practice directory. Avoid broad recursive permission changes such as \`chmod -R 777\`; they can expose data or break services.

Ownership can be inspected with \`ls -l\` or \`stat\`. Changing ownership usually requires elevated rights and should follow an approved change procedure. The goal is the minimum access necessary, not the most restrictive setting regardless of operational need.`, ["Permissions apply to owner, group, and others.", "Execute on a directory allows traversal; it does not mean running a file.", "Use a narrowly scoped test file when learning chmod.", "Least privilege avoids both overexposure and unnecessary service disruption."]),
  lesson("linux-4.3", "sudo, Authentication, and Account Review", `# sudo, Authentication, and Account Review

\`sudo\` allows an authorized user to run specific commands with elevated privileges according to local policy. It is not a request to prepend \`sudo\` to every command. Check the target and expected effect first, and follow the organization's approval process.

\`\`\`bash
sudo -l
last
\`\`\`

\`sudo -l\` displays the current user's permitted sudo rules. \`last\` summarizes recorded login sessions where the required accounting data is available. Authentication evidence may be in journald or distribution-specific files such as \`/var/log/auth.log\` or \`/var/log/secure\`.

## Practical exercise: permission review

In a user-owned lab directory, create a non-sensitive text file, inspect it with \`stat\`, set owner-only access with \`chmod 600\`, and inspect it again. Do not alter system accounts or authentication files.`, ["sudo is controlled by policy and should be used only when needed.", "Login history tools and log locations vary by host configuration.", "Check permissions before accessing sensitive files.", "Never experiment by changing system accounts or authentication files."], {
    title: "Least-Privilege File Check",
    description: "Review and tighten access on a non-sensitive file created for practice.",
    steps: ["Create ~/linux-lab/private-note.txt containing a harmless practice sentence.", "Run stat on the file and record its current permission mode.", "Apply chmod 600 only to that practice file.", "Run stat again and explain which classes retain access."],
    labScenario: "A report file in a home-directory lab contains no sensitive information, but its access mode is broader than intended.",
    labQuestions: [
      { id: "linux-lab-4a", question: "What access does mode 600 grant?", answer: "Read and write for the owner only", hint: "The first digit is owner; the other two are group and others." },
      { id: "linux-lab-4b", question: "Should you test chmod on /etc or a production file?", answer: "No, use a user-owned practice file", hint: "Keep the scope narrow and reversible." },
    ],
  }),

  lesson("linux-5.1", "Processes and Resource Use", `# Processes and Resource Use

A process is a running program with an identifier (PID), owner, state, and resource use. A process tree can show how one program started another.

\`\`\`bash
ps -eo pid,ppid,user,stat,etime,cmd --sort=pid | head
top
pgrep -a sshd
\`\`\`

Use a process listing to establish what is running and under which account. A process name alone is not proof of legitimacy or malice; compare its path, parent, owner, arguments, start time, network activity, and expected software inventory.

Do not terminate a process solely because it looks unfamiliar. Stopping a service can disrupt users or destroy volatile context. Preserve relevant observations and follow incident-response authorization before containment.`, ["A process has an identity, owner, parent, state, and resource context.", "Process names alone do not establish whether activity is legitimate.", "Correlate process path, parent, account, time, and network context.", "Do not terminate processes without an approved response decision."]),
  lesson("linux-5.2", "Services and systemd", `# Services and systemd

Many distributions use systemd to manage services. Read-only inspection can show whether a unit is active, which executable it uses, and recent service messages.

\`\`\`bash
systemctl --no-pager status ssh
systemctl list-units --type=service --state=running
journalctl -u ssh --since '1 hour ago' --no-pager
\`\`\`

The service unit may be named \`ssh\` or \`sshd\` depending on distribution. \`systemctl status\` is an inspection command; \`start\`, \`stop\`, \`restart\`, and \`enable\` change system state. Do not use state-changing actions on a production host without authorization.

Compare a service's unit configuration and executable path with the expected package and baseline. Unexpected auto-start behavior deserves investigation, but legitimate software can install services as part of normal operation.`, ["systemd manages services on many Linux distributions.", "Service names vary; verify the unit name on the host.", "Status and journal commands inspect; start/stop/restart change state.", "Establish expected service context before escalating an anomaly."]),
  lesson("linux-5.3", "Packages, Updates, and Software Inventory", `# Packages, Updates, and Software Inventory

Package managers install and update software while tracking package metadata. Debian-family systems commonly use \`apt\`; Red Hat-family systems commonly use \`dnf\`. Inventory commands should be selected for the distribution.

\`\`\`bash
cat /etc/os-release
apt list --installed
dnf list installed
\`\`\`

The examples show alternative inventory commands; run the one supported by the host. A package name alone may not reveal whether the installed version is approved. Compare package versions with the organization's baseline and vendor security advisories.

Updates can fix vulnerabilities, but changing packages may affect service availability or compatibility. In managed environments, apply updates through the approved maintenance process, capture the change record, and verify service health afterward.`, ["Package tooling differs between distributions.", "Installed software should be compared with an approved baseline.", "A package update can change service behavior and availability.", "Use the organization's tested change process for production updates."]),

  lesson("linux-6.1", "Interfaces, Addresses, and Routes", `# Interfaces, Addresses, and Routes

Network inspection begins with local interfaces and the routing table. These commands are read-only and help identify which addresses belong to the host and where traffic is expected to go.

\`\`\`bash
ip address
ip route
ip link
\`\`\`

An interface can be physical, virtual, loopback, or part of a container or VPN. A route selects a next hop for destination traffic; the default route is used when no more-specific route matches. Compare observations with the host's network role and approved configuration.

An unfamiliar address is not automatically malicious. Cloud, container, VPN, and high-availability systems often create virtual interfaces. Document the interface name, address, state, collection time, and relevant host context.`, ["ip address shows interface addresses; ip route shows routing decisions.", "Virtual interfaces can be expected on cloud, VPN, or container hosts.", "The default route is used when no more-specific route matches.", "Compare network observations with the host's expected role." ]),
  lesson("linux-6.2", "Ports, Sockets, DNS, and Connections", `# Ports, Sockets, DNS, and Connections

Sockets describe communication endpoints. A listening socket indicates a local program is accepting connections; it does not by itself prove that the service is exposed externally or compromised.

\`\`\`bash
ss -lntup
getent hosts example.org
ip route get 203.0.113.10
\`\`\`

\`ss\` lists sockets. Some process details may require elevated privileges, but do not elevate access unless authorized. DNS resolution can be affected by local caches, split DNS, or configured resolver policy. Use approved test domains and networks; do not probe systems outside your scope.

When reviewing a suspicious connection, preserve source/destination addresses, ports, process owner, observed time, and the relevant network segment. An IP address alone may be shared or reassigned.`, ["A listening socket is a finding to contextualize, not a verdict.", "ss shows socket information; process details may be permission-limited.", "DNS answers can depend on local resolver and network policy.", "Only test destinations included in your authorization scope." ]),
  lesson("linux-6.3", "Network Troubleshooting for Analysts", `# Network Troubleshooting for Analysts

Troubleshoot from the local host outward: interface state, address, route, name resolution, then the authorized service test. Keep each check narrow and record its result.

\`\`\`bash
ip link
ip address
ip route
getent hosts approved-service.example
\`\`\`

Avoid broad scans or repeated connection attempts on production networks. If you have approval to test one known service, use the organization's standard client and expected port. A failed connection can result from routing, firewall policy, service health, DNS, or access controls; it does not identify the cause by itself.

## Practical exercise: inspect a lab host

In an authorized training VM, capture interface state, addresses, routes, and resolver output for an approved test domain. Do not change firewall rules or scan an address range.`, ["Troubleshoot layer by layer and record each observation.", "A failed connection can have several possible causes.", "Keep connectivity tests limited to approved services and destinations.", "Do not broaden a diagnostic into an unapproved network scan."], {
    title: "Read-Only Network Triage",
    description: "Collect basic network context from an authorized practice VM without changing its configuration.",
    steps: ["Run ip link and note interface state.", "Run ip address and identify the lab interface address.", "Run ip route and record the default route if present.", "Use getent hosts only with an approved training domain."],
    labScenario: "A SOC ticket says a Linux service cannot reach an approved internal endpoint, but no network configuration changes are authorized.",
    labQuestions: [
      { id: "linux-lab-6a", question: "Which command displays the host's routing table?", answer: "ip route", hint: "Use the ip command's route subcommand." },
      { id: "linux-lab-6b", question: "Should you scan the entire subnet to diagnose one approved service?", answer: "No, keep testing limited to the approved destination", hint: "Troubleshooting scope remains bounded by authorization." },
    ],
  }),

  lesson("linux-7.1", "Linux Logs and the Journal", `# Linux Logs and the Journal

Linux logs can be stored in traditional text files, in the systemd journal, or in a centralized logging platform. Source availability and retention depend on configuration.

\`\`\`bash
journalctl --since '30 minutes ago' --no-pager
journalctl -p warning --since today --no-pager
ls -ld /var/log
\`\`\`

Use a bounded time range and a specific service or priority when possible. A missing event does not prove that the activity did not occur: logging may be disabled, filtered, rotated, delayed, or stored remotely. Check the host clock and time zone before correlating events.

Keep raw records and collection notes. If exporting a subset, document the command, filters, time window, and any truncation so another analyst can reproduce the review.`, ["Linux logs may be in journald, files, or a central platform.", "Use bounded time ranges and targeted filters.", "Absence of a log event is not proof that activity never occurred.", "Document collection methods and time-zone assumptions."]),
  lesson("linux-7.2", "Authentication Events and SSH Review", `# Authentication Events and SSH Review

Authentication records can show accepted or rejected logins, account names, source addresses, and authentication methods. Exact messages and storage locations vary by configuration.

\`\`\`bash
journalctl -u ssh --since today --no-pager
grep -F 'Failed password' /var/log/auth.log
grep -F 'Failed password' /var/log/secure
\`\`\`

The file paths are alternatives used by different distributions and may not exist on a particular host. Confirm the configured source and access permissions. Group events by account, source, time, and result, then compare them with expected administrative activity and identity-provider records.

Do not infer a successful compromise from failed attempts alone. Look for corroboration such as a later accepted session, unusual privilege use, new persistence, or activity outside the account's normal pattern.`, ["Authentication log paths and messages vary by distribution.", "Group events by identity, source, time, and result.", "Failed logins need corroboration before declaring compromise.", "Correlate host evidence with identity and network telemetry." ]),
  lesson("linux-7.3", "Time, Integrity, and Incident Evidence", `# Time, Integrity, and Incident Evidence

An investigation needs a reproducible record of what was collected, from which host, by whom, and when. Note the host time zone and any known clock offset. Keep source records intact and work from a documented copy.

\`\`\`bash
date -Is
timedatectl status
sha256sum ~/linux-lab/reports/sample-working.log
\`\`\`

The hash helps detect whether a file changes after collection; it does not establish that the original file was trustworthy before collection. Record the hash, file path, collection time, operator, and transfer method in the approved evidence record.

## Practical exercise: review an authentication timeline

Use a training dataset. Normalize timestamps to a chosen time zone, separate failed from accepted sessions, and correlate one event with a second source before reaching a conclusion.`, ["Record host clock and time-zone context for event timelines.", "A hash can help detect later changes but does not prove original authenticity.", "Preserve source data and document copy and transfer steps.", "Correlate multiple sources before making incident claims."], {
    title: "Evidence Notes and Timeline",
    description: "Practice documenting a training log review with repeatable time and integrity notes.",
    steps: ["Record date -Is and timedatectl status from the authorized lab host.", "Copy the supplied training log to the lab reports directory.", "Run sha256sum on the copy and record the value in your lab notes.", "Build a short timeline and identify which details need corroboration."],
    labScenario: "A training investigation includes authentication events from a host whose local time zone is not UTC.",
    labQuestions: [
      { id: "linux-lab-7a", question: "What does a SHA-256 hash help you check after collection?", answer: "Whether the file changed after the hash was recorded", hint: "A hash is a content fingerprint, not proof of original truth." },
      { id: "linux-lab-7b", question: "What time context should accompany a timeline?", answer: "The host time zone and any known clock offset", hint: "Event timestamps need a consistent reference." },
    ],
  }),

  lesson("linux-8.1", "Linux Host Hardening Basics", `# Linux Host Hardening Basics

Hardening reduces unnecessary exposure while preserving the system's required function. Begin from an approved baseline and understand the role of the host before proposing changes.

Common defensive practices include:

- Keep supported software updated through a tested change process.
- Remove or disable unused services only after confirming ownership and impact.
- Use individual accounts, strong authentication, and least privilege.
- Restrict administrative access and review SSH configuration through approved change control.
- Centralize logs, monitor time synchronization, and test recovery procedures.

Do not paste a generic hardening command set into production. A setting that is appropriate for one server may interrupt a dependency on another. Record the reason, expected impact, rollback, and verification plan for each change.`, ["Hardening should follow the host's role and approved baseline.", "Remove services only after checking ownership and dependencies.", "Administrative access should be limited and attributable to individual users.", "Plan impact, rollback, and verification before production changes."]),
  lesson("linux-8.2", "Secure Administration and Change Safety", `# Secure Administration and Change Safety

Secure administration means using an approved account, a managed access path, and a documented change. Use least privilege, protect credentials, and avoid sharing interactive sessions. Secrets should not be placed in command arguments or shell history.

Before a change, confirm:

1. The target host and affected service.
2. The approved change request and maintenance window.
3. A known-good backup or recovery method.
4. The expected verification steps and rollback owner.

For a suspicious host, follow incident-response policy before making changes. Containment can be appropriate, but unapproved restarts, package updates, or cleanup may remove volatile evidence or interrupt business services. Preserve observations and escalate when authority is unclear.`, ["Use named, approved accounts and protected credential handling.", "Do not place secrets in command arguments or shell history.", "Production changes need an approval, recovery method, and verification plan.", "During an incident, preserve evidence and follow response authority." ]),
  lesson("linux-8.3", "Capstone: Triage a Linux Host", `# Capstone: Triage a Linux Host

In this capstone, you receive a report of repeated SSH failures followed by an unfamiliar service on a training VM. Your goal is to gather bounded evidence and write a defensible handoff—not to remediate the host without authorization.

## Triage sequence

1. Identify the distribution, kernel, current time, and time zone.
2. Review authentication events for the approved time window.
3. Inspect the relevant process and service context using read-only commands.
4. Review listening sockets and the route context without scanning other hosts.
5. Record file paths, hashes of authorized copies, sources, and limitations.
6. State what is known, what remains uncertain, and who should approve containment.

## Practical exercise: evidence-first handoff

Use only a supplied training VM or dataset. Do not stop services, delete files, modify accounts, or change firewall rules. Include raw observations separately from your interpretation.`, ["Collect system, account, process, service, network, and log context.", "Keep all commands within the authorized host and time scope.", "Separate raw observations from interpretation and confidence.", "Escalate containment decisions to the authorized incident owner."], {
    title: "Linux Host Triage Handoff",
    description: "Prepare an evidence-first summary of a training incident using read-only checks.",
    steps: ["Record distribution, kernel, current time, and time zone.", "Review only the supplied authentication-event window.", "Inspect the named service and process without stopping or restarting it.", "Write a handoff that separates observed facts, hypotheses, gaps, and requested approvals."],
    labScenario: "A training VM shows repeated SSH failures and a service name not present in the usual baseline. You are authorized to inspect but not modify the VM.",
    labQuestions: [
      { id: "linux-lab-8a", question: "What should you do before stopping the unfamiliar service?", answer: "Preserve observations and obtain approved containment authority", hint: "The exercise authorizes inspection only." },
      { id: "linux-lab-8b", question: "How should the handoff distinguish evidence from analysis?", answer: "List raw observations separately from hypotheses and conclusions", hint: "Another analyst should be able to reproduce your reasoning." },
    ],
  }),
];

const question = (
  id: string,
  scenario: string,
  prompt: string,
  options: string[],
  correctAnswer: number,
  explanation: string,
  tags: string[],
  difficulty: QuizQuestion["difficulty"] = "easy",
): QuizQuestion => ({ id, scenario, question: prompt, options, correctAnswer, explanation, tags, difficulty });

const moduleQuizzes: QuizData[] = [
  {
    quizId: "linux-q1", courseId, title: "Linux Orientation and Safe Shell Use", description: "Identify system context and choose safe first commands during a defensive review.", passingScore: 70, timeLimit: 12,
    questions: [
      question("linux-q1-1", "A new analyst receives access to an unfamiliar Linux VM. The ticket gives no distribution details.", "Which file should the analyst inspect first to identify the distribution?", ["/etc/os-release", "/proc/uptime", "/var/run/utmp", "/etc/hosts"], 0, "The os-release file provides standardized distribution identification fields.", ["orientation"]),
      question("linux-q1-2", "A copied command includes sudo and an unfamiliar recursive option. The analyst only needs to learn its syntax.", "What is the safest next step?", ["Run it as root on the VM", "Read its help or manual page first", "Add another wildcard", "Paste it into a production terminal"], 1, "Documentation can explain options without executing the command or changing a system.", ["shell-safety"]),
      question("linux-q1-3", "A ticket asks for the current operator and their group memberships, with no system changes required.", "Which command provides that identity context?", ["id", "reboot", "mount -a", "mkfs"], 0, "id reports the current user and group IDs without changing system state.", ["identity"]),
      question("linux-q1-4", "A shell history line contains a token that should not be shared in a ticket.", "What should the analyst do before attaching command history?", ["Review and redact sensitive arguments", "Upload the full history publicly", "Run the token again to confirm it", "Store the history in /tmp without review"], 0, "Shell history can contain secrets and should be reviewed before sharing.", ["data-handling"]),
    ],
  },
  {
    quizId: "linux-q2", courseId, title: "Filesystem and Path Investigation", description: "Interpret Linux paths, metadata, links, and mounts in a bounded investigation.", passingScore: 70, timeLimit: 12,
    questions: [
      question("linux-q2-1", "An analyst's current directory is /home/analyst/reports. The ticket names /var/log/auth.log.", "Is the ticket path absolute or relative?", ["Absolute, because it begins with /", "Relative, because it names a file", "Relative, because /var is not the root", "It cannot be determined"], 0, "A path beginning with / is absolute and is resolved from the root directory.", ["paths"]),
      question("linux-q2-2", "A file named capture.txt may be a symlink to another mounted location.", "Which pair of checks best establishes metadata and mount context?", ["stat and findmnt", "echo and reboot", "history and passwd", "chmod and rm"], 0, "stat inspects the file metadata, while findmnt shows mounted filesystem relationships.", ["filesystem"]),
      question("linux-q2-3", "The team needs to find .log files only within its approved lab folder.", "Which search approach best respects scope?", ["find the approved folder with -type f and a quoted pattern", "search the entire root filesystem with no filters", "follow every link on every mounted disk", "run a cleanup command on matching files"], 0, "A narrow search in the approved directory reduces noise and respects investigation scope.", ["find"]),
      question("linux-q2-4", "A file's modified time appears one hour later than a related server event.", "What context should be checked before interpreting the timeline?", ["Host time zone and clock offset", "The file extension only", "The analyst's shell prompt color", "Whether the file is hidden"], 0, "Time zone and clock differences can explain apparent ordering discrepancies.", ["timeline"]),
    ],
  },
  {
    quizId: "linux-q3", courseId, title: "Text Processing and Log Summaries", description: "Choose safe, reproducible ways to filter and summarize text-based security records.", passingScore: 70, timeLimit: 12,
    questions: [
      question("linux-q3-1", "A large training log must be reviewed without printing thousands of lines.", "Which tool is designed for interactive paged viewing?", ["less", "mkfs", "kill", "passwd"], 0, "less lets an analyst navigate a file without dumping the entire contents at once.", ["logs"]),
      question("linux-q3-2", "The search phrase contains brackets that grep would otherwise interpret as a pattern.", "Which option requests literal matching?", ["grep -F", "grep -R", "grep -cE", "grep --delete"], 0, "The -F option treats the pattern as a fixed string rather than a regular expression.", ["grep"]),
      question("linux-q3-3", "A summary script splits records on spaces, but a message field contains quoted spaces.", "What should the analyst do before trusting the counts?", ["Compare several results with the raw records and use format-aware parsing", "Assume every space is a field boundary", "Delete the records with quotes", "Increase privileges and rerun"], 0, "Quoted or structured fields can invalidate naive delimiter parsing; validate against source records.", ["data-quality"], "medium"),
      question("linux-q3-4", "The analyst wants a working copy of a sample log and must preserve the provided source.", "Which practice is safest?", ["Copy it to a separate lab directory and analyze the copy", "Redirect output over the source file", "Append filtered results to the source", "Rename the source without recording it"], 0, "A separate working copy preserves the original and makes analysis reproducible.", ["evidence"]),
    ],
  },
  {
    quizId: "linux-q4", courseId, title: "Accounts and Permissions", description: "Apply identity and least-privilege concepts to routine defensive checks.", passingScore: 70, timeLimit: 12,
    questions: [
      question("linux-q4-1", "A service account appears in a process listing. The analyst needs its numeric IDs and groups.", "Which command provides the current user's identity details when run as that account?", ["id", "df -h", "ip route", "journalctl -b"], 0, "id reports the effective user and group identity for the current shell.", ["accounts"]),
      question("linux-q4-2", "A harmless report in the analyst's lab folder should be readable and writable only by its owner.", "Which mode expresses that requirement?", ["600", "777", "755", "644"], 0, "Mode 600 grants read/write to the owner and no access to group or others.", ["permissions"]),
      question("linux-q4-3", "An unfamiliar file is readable only by root. The analyst has no approval to access it.", "What is the appropriate action?", ["Follow access policy and request authorization", "Use sudo to read it anyway", "Change its permissions", "Copy it to a public folder"], 0, "Access controls and authorization remain in force during an investigation.", ["authorization"]),
      question("linux-q4-4", "A colleague recommends chmod -R 777 on a service directory to fix a permissions issue.", "Why should the analyst reject this as a first response?", ["It can expose data and change many files beyond the intended scope", "It only changes timestamps", "It cannot affect directories", "It is a read-only command"], 0, "Recursive world-readable/writable permissions can create broad exposure and service risk.", ["least-privilege"], "medium"),
    ],
  },
  {
    quizId: "linux-q5", courseId, title: "Processes, Services, and Packages", description: "Investigate running software and services without disrupting the host.", passingScore: 70, timeLimit: 12,
    questions: [
      question("linux-q5-1", "A process name looks unfamiliar on a server.", "Which additional context is most useful before calling it malicious?", ["Executable path, parent, owner, arguments, start time, and expected baseline", "The process name alone", "The desktop wallpaper", "Only the current disk capacity"], 0, "A process should be assessed with identity, lineage, path, behavior, and host-role context.", ["processes"], "medium"),
      question("linux-q5-2", "A ticket asks whether a service is currently active, and no change is authorized.", "Which action is appropriate?", ["Use systemctl status for the verified unit name", "Restart the service", "Disable it at boot", "Delete its unit file"], 0, "systemctl status is an inspection action; restart and disable modify system state.", ["systemd"]),
      question("linux-q5-3", "A Linux VM uses a Debian-family distribution. The analyst needs installed package inventory.", "Which tool family is typically relevant?", ["APT", "DNF only", "MSI", "Homebrew only"], 0, "Debian-family systems commonly use APT, though local configuration should be verified.", ["packages"]),
      question("linux-q5-4", "An update is available for a production service during business hours.", "What is the best next step?", ["Use the approved maintenance and change process", "Upgrade immediately without a backup", "Kill all related processes", "Disable logging first"], 0, "Production updates should be tested, approved, scheduled, and verified.", ["change-management"]),
    ],
  },
  {
    quizId: "linux-q6", courseId, title: "Linux Network Fundamentals", description: "Read local interface, route, socket, and resolver information within authorized scope.", passingScore: 70, timeLimit: 12,
    questions: [
      question("linux-q6-1", "The analyst needs to see local addresses assigned to a Linux host.", "Which command is the best fit?", ["ip address", "chmod", "last", "findmnt"], 0, "ip address lists addresses associated with local interfaces.", ["network"]),
      question("linux-q6-2", "A server has no route to a known internal service, and inspection is authorized.", "Which command shows its routing table?", ["ip route", "wc -l", "stat", "getent group"], 0, "ip route displays the system routing table.", ["routing"]),
      question("linux-q6-3", "A listening port is found on a host. The service is not in the baseline.", "What is the best interpretation?", ["Investigate process, owner, host role, and exposure context", "Declare compromise from the port alone", "Scan every nearby subnet", "Immediately stop the service"], 0, "A listening socket needs context and authorized follow-up; it is not a verdict by itself.", ["sockets"], "medium"),
      question("linux-q6-4", "One approved service cannot be reached from a lab host.", "What is the safest troubleshooting scope?", ["Check local interface, route, DNS, then the approved service only", "Run a broad scan of the entire network", "Change firewall policy without approval", "Repeatedly probe unrelated hosts"], 0, "A layered, bounded diagnostic stays within the approved target and avoids unnecessary network activity.", ["troubleshooting"]),
    ],
  },
  {
    quizId: "linux-q7", courseId, title: "Logs and Evidence Handling", description: "Review Linux authentication records and preserve a defensible incident timeline.", passingScore: 70, timeLimit: 12,
    questions: [
      question("linux-q7-1", "A host uses systemd and the analyst needs recent messages for its SSH service.", "Which command pattern is appropriate after verifying the unit name?", ["journalctl -u ssh --since today", "chmod -R 777 /var/log", "mkfs /var/log", "passwd ssh"], 0, "journalctl can filter records by unit and time range; the unit name varies by distribution.", ["journald"]),
      question("linux-q7-2", "A training host has failed SSH logins but no accepted sessions in the same window.", "What conclusion is justified?", ["There were failed attempts; compromise is not established by them alone", "The host is definitely compromised", "The source address is definitely the attacker", "Logs prove no other activity occurred"], 0, "Failed attempts are a signal; assess accepted sessions and corroborating evidence before concluding.", ["authentication"], "medium"),
      question("linux-q7-3", "A copied log file's SHA-256 value is recorded during collection.", "What does that value help establish?", ["Whether the copy changes after the hash is recorded", "That the original records were truthful", "That the file contains no malware", "That the host clock is correct"], 0, "A cryptographic hash can reveal later content changes but cannot prove pre-collection authenticity.", ["integrity"]),
      question("linux-q7-4", "Two hosts show an event order that appears inconsistent by one hour.", "What should be checked first?", ["Time zones and clock synchronization", "The log file extensions", "The shell prompt", "The process IDs only"], 0, "Time zone and clock-offset differences can distort cross-host event ordering.", ["timeline"]),
    ],
  },
  {
    quizId: "linux-q8", courseId, title: "Hardening and Defensive Triage", description: "Choose evidence-first, authorized responses to Linux security findings.", passingScore: 70, timeLimit: 12,
    questions: [
      question("linux-q8-1", "A host has an unused-looking service, but its application owner is unknown.", "What should happen before disabling it?", ["Confirm ownership, dependencies, and change authority", "Disable it immediately", "Delete its executable", "Remove all service logs"], 0, "Service changes can interrupt dependencies; establish ownership and approval first.", ["hardening"]),
      question("linux-q8-2", "A responder has inspection-only authority and sees a suspicious service.", "What should the responder do before containment?", ["Preserve observations and escalate for authorized action", "Stop and delete the service", "Reboot the host", "Wipe the logs"], 0, "The responder must stay within authority and preserve evidence for the incident owner.", ["incident-response"], "medium"),
      question("linux-q8-3", "A handoff contains observed events and a theory about an attacker.", "How should the report present them?", ["Separate observations from hypotheses and state uncertainty", "Combine them as confirmed facts", "Remove timestamps", "Omit the data sources"], 0, "Separating evidence from interpretation makes the analysis reproducible and defensible.", ["reporting"]),
      question("linux-q8-4", "A hardening change is approved for a production server.", "Which items should be documented before applying it?", ["Expected impact, backup/rollback, verification, and approval", "Only the command text", "No record if it is routine", "A plan to disable monitoring"], 0, "A safe change includes authorization, impact expectations, rollback, and post-change validation.", ["change-management"]),
    ],
  },
];

const finalQuestions: QuizQuestion[] = [
  question("linux-final-01", "You are assigned an unfamiliar server and the ticket omits its Linux distribution.", "Which first step provides the most useful platform context?", ["Read /etc/os-release", "Restart the host", "Install another package manager", "Change the default route"], 0, "Distribution identity helps select accurate documentation and expected package/log conventions.", ["orientation"]),
  question("linux-final-02", "A command copied into a ticket includes sudo, a recursive flag, and a wildcard.", "What should you do before running it?", ["Read the manual and confirm target, effect, and authorization", "Run it on production to observe the result", "Add more wildcards", "Pipe it into a shell immediately"], 0, "Understand commands and scope before execution, especially when privileges or recursion are involved.", ["shell-safety"]),
  question("linux-final-03", "An investigation asks for the current account's group memberships.", "Which command is the most direct read-only check?", ["id", "reboot", "mkfs", "shutdown"], 0, "id reports the current user and group identifiers without changing the system.", ["identity"]),
  question("linux-final-04", "The analyst's current path is /home/analyst. A ticket refers to /var/log/secure.", "How should that path be classified?", ["Absolute", "Relative", "A shell variable", "A symbolic link by definition"], 0, "A leading slash means the path starts at the filesystem root.", ["paths"]),
  question("linux-final-05", "A search task is limited to a user-owned evidence folder.", "Which approach best meets the scope?", ["Run find only beneath that folder with a specific file filter", "Search every mounted filesystem", "Follow all links on the host", "Search and delete matching files"], 0, "A narrow starting point and filter reduce noise and avoid exceeding authorization.", ["filesystem"]),
  question("linux-final-06", "A file timestamp conflicts with a central log by 90 minutes.", "Which information should be checked before ordering events?", ["Host time zone and clock offset", "File extension", "Current shell", "Directory name only"], 0, "Time settings and clock drift can create apparent ordering differences.", ["timeline"]),
  question("linux-final-07", "A path may point through a symlink to a mounted volume.", "Which tools best help verify the path and mount context?", ["readlink and findmnt", "passwd and history", "kill and top", "chmod and reboot"], 0, "readlink resolves symbolic-link paths; findmnt displays mounted filesystem relationships.", ["filesystem"]),
  question("linux-final-08", "A log has several gigabytes of records, and you need an initial spot-check.", "Which method avoids dumping the entire file to the terminal?", ["Use less or a bounded head/tail selection", "cat the full file into a ticket", "Run reboot", "Redirect over the original"], 0, "Paged and bounded views support review without overwhelming the terminal or modifying the source.", ["logs"]),
  question("linux-final-09", "A text search contains a literal string with regex metacharacters.", "Which grep option avoids interpreting the string as a regular expression?", ["-F", "-R", "-nE", "--overwrite"], 0, "grep -F performs fixed-string matching.", ["grep"]),
  question("linux-final-10", "A quick awk summary reports 500 source addresses, but sample records contain quoted fields.", "What is the best validation?", ["Inspect raw examples and confirm the parser matches the log format", "Trust the count because it is numeric", "Delete quoted lines", "Repeat with sudo"], 0, "Incorrect field splitting can produce plausible but wrong summaries; validate against raw records.", ["data-quality"], "medium"),
  question("linux-final-11", "The analyst needs to preserve an original training log while filtering it.", "What is the best workflow?", ["Copy the file to a separate working directory and analyze the copy", "Overwrite the original with grep output", "Append the summary to the source", "Rename it without notes"], 0, "Separate working copies preserve source data and improve reproducibility.", ["evidence"]),
  question("linux-final-12", "A report file in a lab folder should be accessible only to its owner.", "Which permission mode is appropriate for owner read/write only?", ["600", "777", "755", "644"], 0, "Mode 600 grants read/write to the owner, with no group or other access.", ["permissions"]),
  question("linux-final-13", "A process runs as a service account and has an unexpected name.", "Which evidence should be considered before escalation?", ["Owner, executable path, parent, arguments, start time, and expected role", "Name alone", "Only disk free space", "Only the shell prompt"], 0, "Process attribution and behavior require multiple contextual signals.", ["processes"], "medium"),
  question("linux-final-14", "A regular user requests a restricted file, but no incident authorization allows access.", "What is the correct response?", ["Follow access policy and request approval", "Use sudo regardless", "Change permissions", "Copy the file to a shared folder"], 0, "Investigative purpose does not remove access-control or authorization requirements.", ["authorization"]),
  question("linux-final-15", "A file named report.txt may contain binary content despite its extension.", "Which command can inspect the likely file type?", ["file report.txt", "last report.txt", "ip report.txt", "systemctl report.txt"], 0, "file examines content signatures and metadata to identify a likely type.", ["filesystem"]),
  question("linux-final-16", "The team wants to confirm whether SSH is active without changing it.", "Which action is appropriate?", ["Use systemctl status with the verified unit name", "Restart SSH", "Disable the service", "Delete its unit file"], 0, "systemctl status is a read-only service inspection; state-changing subcommands are not.", ["systemd"]),
  question("linux-final-17", "A server process looks unfamiliar but is listed in a software deployment change.", "What is the best next check?", ["Compare its path, owner, parent, time, and package baseline with the change record", "Immediately terminate it", "Assume the change proves it is safe", "Delete its logs"], 0, "Correlate expected deployment evidence with process context; neither name nor ticket alone settles the finding.", ["processes"], "medium"),
  question("linux-final-18", "A supported security update is available for a business-critical service.", "What should an analyst recommend?", ["Follow tested maintenance, approval, rollback, and verification steps", "Apply it without notice", "Disable the service permanently", "Stop collecting logs"], 0, "Updates should be managed through an approved and tested change process.", ["packages"]),
  question("linux-final-19", "A host has multiple virtual interfaces and one address the analyst does not recognize.", "What is the best interpretation?", ["Check host role, cloud/container/VPN context, and baseline", "Assume it is malicious", "Delete the interface", "Scan every connected network"], 0, "Virtual interfaces are common; compare them with the system's expected role and configuration.", ["network"]),
  question("linux-final-20", "A route lookup is needed during a local connectivity review.", "Which command displays Linux routes?", ["ip route", "stat", "wc -l", "getent group"], 0, "ip route displays routing entries and next hops.", ["routing"]),
  question("linux-final-21", "A listening socket is bound on a Linux host.", "What does that observation establish by itself?", ["A local process is listening; exposure and risk need more context", "The host is compromised", "The port is reachable from the internet", "The service is approved"], 0, "A socket listing does not establish external reachability or maliciousness.", ["sockets"]),
  question("linux-final-22", "A service hostname fails to resolve from a Linux lab VM.", "Which read-only check can query the configured name service?", ["getent hosts the-approved-name", "chmod the hostname", "mkfs the resolver", "kill the DNS service"], 0, "getent hosts uses configured name-service resolution and does not alter settings.", ["dns"]),
  question("linux-final-23", "A network test is approved for one internal service, not the surrounding subnet.", "What is the safe diagnostic scope?", ["Inspect local interface/route/DNS and test only the approved service", "Scan the whole subnet", "Probe unrelated external addresses", "Change the firewall without approval"], 0, "Troubleshooting must stay within the explicitly approved target and method.", ["authorization"]),
  question("linux-final-24", "An analyst wants recent systemd messages for one service.", "Which tool is appropriate after verifying the unit name?", ["journalctl -u service --since '1 hour ago'", "passwd -u service", "rm -rf service", "mkfs service"], 0, "journalctl supports service and time filtering for the systemd journal.", ["journald"]),
  question("linux-final-25", "An authentication log path mentioned in a playbook is missing on this host.", "What should the analyst do?", ["Verify the distribution and configured logging source; check journald or the correct file", "Create a blank file and report no events", "Assume no authentication occurred", "Disable the logging service"], 0, "Log paths depend on distribution and configuration; absence of one file is not proof of no events.", ["logs"]),
  question("linux-final-26", "There are repeated SSH failures followed by no clear accepted login in host logs.", "What is the defensible conclusion?", ["Failed attempts were observed; compromise remains unconfirmed", "The account was definitely taken over", "The host has no other evidence", "The source address is certainly malicious"], 0, "Failed events merit investigation but do not prove a successful compromise without corroboration.", ["authentication"], "medium"),
  question("linux-final-27", "A copy of a log is hashed at collection and again later; the values differ.", "What does that indicate?", ["The file content changed between the two hash calculations", "The original logs were necessarily false", "The host time zone changed", "The file is definitely malicious"], 0, "Different cryptographic hashes indicate different file contents, subject to correct collection and calculation.", ["integrity"]),
  question("linux-final-28", "An incident report includes a theory that an unfamiliar process was attacker-controlled.", "How should that theory be written?", ["Label it as a hypothesis and list evidence needed to validate it", "State it as a confirmed fact", "Remove all source references", "Omit uncertainty"], 0, "A clear report separates observed evidence from hypotheses and identifies gaps.", ["reporting"]),
  question("linux-final-29", "A responder with inspection-only authority identifies a suspicious service.", "What is the next defensible action?", ["Preserve observations and escalate for authorized containment", "Stop and delete the service", "Reboot immediately", "Clear the journal"], 0, "The responder should not exceed authority or destroy evidence; escalate the requested action.", ["incident-response"], "medium"),
  question("linux-final-30", "A hardening change is proposed for a production Linux host.", "Which preparation is most complete?", ["Confirm role and approval, assess impact, plan rollback, then verify", "Run a generic command list without testing", "Disable logging during the change", "Change permissions recursively to 777"], 0, "Safe hardening is tailored to the host and includes authorization, impact review, rollback, and verification.", ["hardening"]),
];

export const linuxFundamentalsQuizzes: QuizData[] = [
  ...moduleQuizzes,
  {
    quizId: "linux-q9", courseId, title: "Linux Fundamentals for Cybersecurity — Certification Exam", description: "A scenario-based assessment across Linux system orientation, command-line safety, files, identities, services, networks, logs, and defensive response.", questions: finalQuestions, passingScore: 80, timeLimit: 60,
  },
];