# Cloud Computing & DevOps Engineering: Linux, Docker, CI/CD Pipelines, IaC & Production Scaling

**DGG Academy — AI avatar lesson video scripts (HeyGen / Synthesia)**

Replace `[PRESENTER NAME]` with the course rep's name. Each scene = one avatar scene; put the **On-screen** text on the slide/background and paste the **Voiceover** into the avatar script box. Pace estimates assume ~150 words per minute.

## Module 1: (Basic Tier): Cloud Computing Architecture, Core Services & IAM Security

### M1-L1 — Cloud Computing Fundamentals & the DevOps Mindset

*8 scenes · ~574 words · ~3:50 min*

**Scene 1**

> On-screen: Module 1 · Lesson 1 · Cloud Computing Fundamentals & the DevOps Mindset · What the cloud is, how it's sold and why DevOps changed how software ships

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 1, Lesson 1: Cloud Computing Fundamentals and the DevOps Mindset — what the cloud is, how it's sold and why DevOps changed how software ships. By the end of this lesson, you'll be able to explain cloud computing and its key characteristics, compare IaaS, PaaS, SaaS and serverless models, compare public, private and hybrid deployment models and describe DevOps culture, practices and roles. Let's get started.

**Scene 2**

> On-screen: What Cloud Computing Is

Let's look at What Cloud Computing Is. Cloud computing means renting computing resources — servers, storage, databases, networking, AI services — over the internet, on demand, and paying only for what you use. Instead of buying and running your own servers, you use someone else's huge, professionally managed data centres. The table on screen covers On-demand self-service, Broad network access, Resource pooling and Rapid elasticity. Did you know: Most Nigerian fintechs, e-commerce platforms and streaming apps run on the cloud — usually AWS, Google Cloud or Azure — sometimes alongside local data centres such as Rack Centre, MainOne or Equinix or Galaxy Backbone.

**Scene 3**

> On-screen: Service Models

Next: Service Models. The table on screen covers IaaS, PaaS, SaaS and Serverless or FaaS. Pro tip: The higher up the stack (IaaS to PaaS to SaaS), the less you manage — but the less control you have. DevOps engineers choose the right level for each workload.

**Scene 4**

> On-screen: Deployment Models & Providers

Now let's talk about Deployment Models and Providers. The table on screen covers Public cloud, Private cloud, Hybrid cloud and Multi-cloud. Be careful: Nigeria's Data Protection Act (NDPA 2023) and sector regulators (for example CBN for financial institutions) may set rules on where personal or financial data can be stored.

**Scene 5**

> On-screen: What DevOps Is

Moving on to What DevOps Is. DevOps is a culture and set of practices that brings development (building software) and operations (running software) together, so teams can ship changes faster, more often and more reliably. The table on screen covers Version control, CI, CD and Infrastructure as Code. Did you know: Industry research (the DORA reports) consistently finds that high-performing teams deploy more frequently AND have lower failure rates — speed and stability go together when you automate well.

**Scene 6**

> On-screen: Roles & the Course Roadmap

Let's look at Roles and the Course Roadmap. In this course you'll go from cloud basics to Linux servers to Docker to CI or CD to Terraform to Kubernetes to monitoring, ending with a production-grade capstone you can show employers. The table on screen covers Cloud engineer, DevOps engineer, Site Reliability Engineer and Platform engineer. In the industry: DevOps and cloud roles are among the best-paid tech jobs in Nigeria and are frequently hired remotely by companies in Europe and North America.

**Scene 7**

> On-screen: Class Work & Practical · Set up your DevOps lab

In class, you'll do a quick activity: Classify the services. Then it's your turn with the practical: Set up your DevOps lab. You'll create a GitHub account, install versus Code and Git on your computer and install WSL2. What you'll submit: gitHub repo devops-lab with README, and screenshots of Git and a Linux terminal working.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Core Cloud Services: Compute, Storage, Networking & Databases.

Let's recap. Today we covered what cloud computing is, iaaS, PaaS, SaaS and serverless, deployment models and providers, what DevOps is and roles and the course roadmap. Remember: choose the right level of abstraction, check data residency rules and automate for speed and stability. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Core Cloud Services: Compute, Storage, Networking and Databases. See you there!

### M1-L2 — Core Cloud Services: Compute, Storage, Networking & Databases

*8 scenes · ~471 words · ~3:08 min*

**Scene 1**

> On-screen: Module 1 · Lesson 2 · Core Cloud Services: Compute, Storage, Networking & Databases · The building blocks every cloud architecture uses

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 1, Lesson 2: Core Cloud Services: Compute, Storage, Networking and Databases — the building blocks every cloud architecture uses. By the end of this lesson, you'll be able to explain regions, availability zones and edge locations, describe compute, storage, networking and database services, launch and connect to a virtual machine and sketch a simple, highly available web architecture. Let's get started.

**Scene 2**

> On-screen: Global Infrastructure

Next: Global Infrastructure. Cloud providers run data centres all over the world. Understanding where your resources live affects speed, cost, resilience and compliance. The table on screen covers Region, Availability Zone and Edge location or CDN PoP. Pro tip: For Nigerian users, test latency from Lagos to candidate regions (for example Cape Town, Ireland, Frankfurt). Put static assets on a CDN (CloudFront, Cloudflare) to make sites fast locally.

**Scene 3**

> On-screen: Compute

Now let's talk about Compute. Key points to remember. One: Instance types trade CPU, memory and cost. Two: AMIs or images are templates for VMs. Three: Key pairs let you log in securely via SSH. Four: Security groups are virtual firewalls controlling traffic.

**Scene 4**

> On-screen: Storage

Moving on to Storage. The table on screen covers Object storage, Block storage, File storage and Archive. Be careful: Publicly exposed storage buckets are one of the most common causes of data breaches worldwide. Keep S3 'Block Public Access' on unless you deliberately need a public website bucket.

**Scene 5**

> On-screen: Networking & Databases

Let's look at Networking and Databases. The table on screen covers VPC, Subnets, Internet gateway or NAT gateway and Load balancer. Pro tip: Use managed databases where possible — the provider handles backups, patching and failover, which are hard to get right yourself.

**Scene 6**

> On-screen: A Simple Highly Available Architecture

Next: A Simple Highly Available Architecture. If one AZ fails, the load balancer sends traffic to the healthy AZ, and the database fails over to its standby. This is the pattern you'll automate later with Terraform and Kubernetes. In the industry: Interviewers often ask you to draw an architecture like this on a whiteboard. Practise explaining each box and why it's there.

**Scene 7**

> On-screen: Class Work & Practical · Launch your first VM

In class, you'll do a quick activity: Service mapping. Then it's your turn with the practical: Launch your first VM. You'll in your AWS account, create a key pair and a security group allowing SSH only and SSH into the instance and run uname -a and df -h. What you'll submit: screenshots of the running instance, SSH session, private S3 bucket and termination.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Identity & Access Management (IAM) and Cloud Security Basics.

Let's recap. Today we covered regions, AZs and edge locations, compute services, storage types, networking and databases and A highly available architecture. Remember: spread across 2+ AZs, keep buckets private and prefer managed databases. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Identity and Access Management (IAM) and Cloud Security Basics. See you there!

### M1-L3 — Identity & Access Management (IAM) and Cloud Security Basics

*8 scenes · ~483 words · ~3:13 min*

**Scene 1**

> On-screen: Module 1 · Lesson 3 · Identity & Access Management (IAM) and Cloud Security Basics · Users, roles, policies, least privilege and the shared responsibility model

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 1, Lesson 3: Identity and Access Management (IAM) and Cloud Security Basics — users, roles, policies, least privilege and the shared responsibility model. By the end of this lesson, you'll be able to explain the shared responsibility model, create IAM users, groups, roles and policies, apply least privilege and MFA and avoid the most common cloud security mistakes. Let's get started.

**Scene 2**

> On-screen: The Shared Responsibility Model

Now let's talk about The Shared Responsibility Model. In the cloud, security is shared. The provider secures the cloud itself; you secure what you put in it. Most cloud breaches are caused by customer misconfiguration — not provider failure. The table on screen covers Physical data centres, Hardware and global network, Virtualisation layer and Managed service infrastructure.

**Scene 3**

> On-screen: IAM Building Blocks

Moving on to IAM Building Blocks. The table on screen covers Root user, IAM user, Group and Role. Pro tip: Prefer roles over long-lived access keys. Give EC2 instances, Lambda functions and CI pipelines roles so they get temporary credentials automatically.

**Scene 4**

> On-screen: Reading an IAM Policy

Let's look at Reading an IAM Policy. Follow along with the example on screen. The table on screen covers Effect, Action, Resource and Condition. Be careful: Avoid policies with "Action": "*" and "Resource": "*" except for trusted admins. Explicit Deny always overrides Allow.

**Scene 5**

> On-screen: Least Privilege & MFA

Next: Least Privilege and MFA. Key points to remember. One: Enable MFA on the root user and all human users. Two: Don't use the root user for daily work. Three: Grant only the permissions needed. Four: Use groups and roles, not individual user policies. Did you know: Attackers scan GitHub constantly for leaked cloud keys. A key pushed to a public repo can be abused within minutes — often to run crypto-mining servers that create huge bills.

**Scene 6**

> On-screen: Secrets & Common Mistakes

Now let's talk about Secrets and Common Mistakes. The table on screen covers Access keys in code or.env committed to Git, SSH open to 0.0.0.0 or 0, Public S3 buckets and Everyone is admin. In the industry: IAM questions appear in almost every cloud interview and certification exam. Being able to write and explain a least-privilege policy is a core skill.

**Scene 7**

> On-screen: Class Work & Practical · Secure your account

In class, you'll do a quick activity: Policy reading. Then it's your turn with the practical: Secure your account. You'll enable MFA on the root user, create an Admins group and a Developers group with appropriate managed policies and create an IAM user. What you'll submit: screenshots of MFA, groups, custom policy JSON, EC2 role test and CloudTrail.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — Cloud Costs, Billing Safety & the AWS CLI.

Let's recap. Today we covered shared responsibility model, IAM building blocks, reading IAM policies, least privilege and MFA and secrets and common mistakes. Remember: lock down the root user, prefer roles over keys and never commit secrets. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Cloud Costs, Billing Safety and the AWS CLI. See you there!

### M1-L4 — Cloud Costs, Billing Safety & the AWS CLI

*8 scenes · ~488 words · ~3:15 min*

**Scene 1**

> On-screen: Module 1 · Lesson 4 · Cloud Costs, Billing Safety & the AWS CLI · Avoiding surprise bills and managing the cloud from the command line

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 1, Lesson 4: Cloud Costs, Billing Safety and the AWS CLI — avoiding surprise bills and managing the cloud from the command line. By the end of this lesson, you'll be able to explain cloud pricing models and main cost drivers, set up budgets, alerts and cost safeguards, install and configure the AWS CLI securely and tag resources and clean up after labs. Let's get started.

**Scene 2**

> On-screen: How Cloud Pricing Works

Moving on to How Cloud Pricing Works. The cloud is pay-as-you-go — powerful, but dangerous if you forget a running resource. Every cloud engineer must understand cost, especially when paying in dollars with a naira card. The table on screen covers On-demand, Savings Plans or Reserved, Spot instances and Free tier or credits.

**Scene 3**

> On-screen: Common Cost Drivers

Let's look at Common Cost Drivers. The table on screen covers Running instances, NAT gateways, Load balancers and Data transfer out. Be careful: Students have woken up to bills of hundreds of dollars from a forgotten NAT gateway, Kubernetes cluster or GPU instance. Always tear down labs the same day.

**Scene 4**

> On-screen: Billing Safety Setup

Next: Billing Safety Setup. Here are the key steps. One: Use a virtual dollar card with a limited balance where possible, rather. Two: Create AWS Budgets alerts. Three: Turn on Cost Anomaly Detection. Four: Check Cost Explorer weekly. Did you know: Nigerian bank cards sometimes have international spend limits or FX restrictions. Virtual dollar cards from fintechs are popular for paying cloud bills — but keep receipts and track spend carefully.

**Scene 5**

> On-screen: The AWS CLI

Now let's talk about The AWS CLI. The AWS CLI lets you manage AWS from your terminal — essential for automation and DevOps work. Pro tip: Use named profiles (--profile lab) to separate accounts. Never paste access keys into chat, code or screenshots.

**Scene 6**

> On-screen: Tagging & Clean-Up

Moving on to Tagging and Clean-Up. Key points to remember. One: Terminate instances. Two: Delete load balancers and NAT gateways. Three: Delete unattached EBS volumes and old snapshots. Four: Release unused Elastic IPs. In the industry: FinOps (cloud financial operations) is a growing specialty. Engineers who design cost-aware systems — and can explain the bill — are highly valued.

**Scene 7**

> On-screen: Class Work & Practical · Billing safety & CLI

In class, you'll do a quick activity: Estimate a bill. Then it's your turn with the practical: Billing safety and CLI. You'll create budgets with alerts at $1, $5 and $10, enable Cost Anomaly Detection and install the AWS CLI and configure a named profile. What you'll submit: budget screenshots, CLI command history (no secrets) and clean-up checklist.

**Scene 8**

> On-screen: Recap · Next: Module 2 — Linux Server Administration, Networking, DNS & Reverse Proxies.

Let's recap. Today we covered cloud pricing models, common cost drivers, billing safety setup, the AWS CLI and tagging and clean-up. Remember: set budget alerts first, tear down labs the same day and use a limited virtual card. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 2, Linux Server Administration, Networking, DNS and Reverse Proxies. See you there!

## Module 2: (Basic Tier): Linux Server Administration, Networking, DNS & Reverse Proxies

### M2-L1 — The Linux Command Line

*8 scenes · ~468 words · ~3:07 min*

**Scene 1**

> On-screen: Module 2 · Lesson 1 · The Linux Command Line · Navigating, managing files and working fluently in the terminal

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 2, Lesson 1: The Linux Command Line — navigating, managing files and working fluently in the terminal. By the end of this lesson, you'll be able to explain why Linux runs most of the cloud, navigate the filesystem and manage files from the terminal, use pipes, redirection, grep and text tools and edit files and write simple Bash scripts. Let's get started.

**Scene 2**

> On-screen: Why Linux?

Let's look at Why Linux. The vast majority of cloud servers, containers and Kubernetes nodes run Linux. A DevOps engineer who isn't comfortable in the Linux terminal can't troubleshoot production — so this is a non-negotiable skill. The table on screen covers Ubuntu LTS, Debian, Amazon Linux or RHEL or Rocky and Alpine. Pro tip: Practise on Ubuntu via WSL2 (Windows), a free-tier cloud VM, or a local VM. Daily practice for 20 minutes beats one long weekend session.

**Scene 3**

> On-screen: The Filesystem & Navigation

Next: The Filesystem and Navigation. Follow along with the example on screen. The table on screen covers or, or home or <user>, or etc and or var or log. Be careful: rm -rf permanently deletes without a recycle bin. Double-check the path — especially when using sudo.

**Scene 4**

> On-screen: Viewing & Searching Text

Now let's talk about Viewing and Searching Text. Follow along with the example on screen. Pro tip: tail -f and grep are your best friends during incidents — you'll use them to watch logs and find errors in real time.

**Scene 5**

> On-screen: Pipes, Redirection & Editing

Moving on to Pipes, Redirection and Editing. Follow along with the example on screen. The table on screen covers or , >, >> and 2>.

**Scene 6**

> On-screen: Your First Bash Script

Let's look at Your First Bash Script. Follow along with the example on screen. Here are the key steps. One: Save as clean-logs.sh. Two: Make executable. Three: Run. Four: Commit it to your devops-lab repo. In the industry: DevOps engineers automate repetitive tasks with small scripts every day. Interviews often include live terminal tasks — 'find the error in this log', 'count requests per IP'.

**Scene 7**

> On-screen: Class Work & Practical · Linux fluency drills

In class, you'll do a quick activity: Terminal treasure hunt. Then it's your turn with the practical: Linux fluency drills. You'll complete the first 10 levels of OverTheWire Bandit, write a Bash script that backs up a folder into a dated.tar.gz and write a log-analysis one-liner and explain each part. What you'll submit: bandit progress screenshot, backup script and log-analysis notes in GitHub.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Users, Permissions, Packages, Services & SSH.

Let's recap. Today we covered why Linux runs the cloud, filesystem and navigation, viewing and searching text, pipes, redirection and editing and your first Bash script. Remember: practise daily, be careful with rm -rf and use set -euo pipefail in scripts. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Users, Permissions, Packages, Services and SSH. See you there!

### M2-L2 — Users, Permissions, Packages, Services & SSH

*8 scenes · ~436 words · ~2:54 min*

**Scene 1**

> On-screen: Module 2 · Lesson 2 · Users, Permissions, Packages, Services & SSH · Administering a Linux server safely

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 2, Lesson 2: Users, Permissions, Packages, Services and SSH — administering a Linux server safely. By the end of this lesson, you'll be able to manage users, groups and sudo access, read and set file permissions and ownership, install software with package managers and manage services with systemd and connect securely with SSH keys. Let's get started.

**Scene 2**

> On-screen: Users, Groups & sudo

Next: Users, Groups and sudo. Linux is multi-user. Every file and process belongs to a user. Good administration means everyone (and every app) has only the access they need — the same least-privilege idea as cloud IAM. Pro tip: Run applications as dedicated non-root users (for example appuser). If the app is compromised, the attacker doesn't get root.

**Scene 3**

> On-screen: File Permissions

Now let's talk about File Permissions. Follow along with the example on screen. The table on screen covers 4, 2, 1 and 750. Be careful: Never fix a permission problem with chmod 777. It lets anyone read, write and execute — a serious security hole.

**Scene 4**

> On-screen: Packages & Updates

Moving on to Packages and Updates. Follow along with the example on screen. Pro tip: Patching is part of your responsibility under the shared responsibility model. Unpatched servers are a top cause of compromises.

**Scene 5**

> On-screen: Services with systemd

Let's look at Services with systemd. After creating a unit file: sudo systemctl daemon-reload andand sudo systemctl enable --now myapp. systemd restarts the app if it crashes and starts it on boot.

**Scene 6**

> On-screen: SSH & Server Hardening

Next: SSH and Server Hardening. Follow along with the example on screen. Key points to remember. One: Use SSH keys; disable password login. Two: Disable root login. Three: Restrict SSH in the cloud firewall to your IP. Four: Enable a host firewall. In the industry: Fresh internet-facing servers receive SSH login attempts within minutes. Hardening a new server is one of the first things any DevOps engineer does.

**Scene 7**

> On-screen: Class Work & Practical · Harden a server

In class, you'll do a quick activity: Permission puzzles. Then it's your turn with the practical: Harden a server. You'll launch an Ubuntu VM, create a sudo user, set up SSH key login and disable password and enable ufw and fail2ban; turn on unattended upgrades. What you'll submit: hardened server runbook with screenshots (no private keys or IPs you want kept private).

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Networking Fundamentals for DevOps.

Let's recap. Today we covered users, groups and sudo, file permissions, packages and updates, services with systemd and SSH and server hardening. Remember: run apps as non-root users, never chmod 777 and disable password SSH login. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Networking Fundamentals for DevOps. See you there!

### M2-L3 — Networking Fundamentals for DevOps

*8 scenes · ~432 words · ~2:53 min*

**Scene 1**

> On-screen: Module 2 · Lesson 3 · Networking Fundamentals for DevOps · IP addresses, subnets, ports, protocols and troubleshooting

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 2, Lesson 3: Networking Fundamentals for DevOps — IP addresses, subnets, ports, protocols and troubleshooting. By the end of this lesson, you'll be able to explain IP addressing, CIDR and subnets, understand ports, protocols and the request path, configure firewall rules correctly and troubleshoot connectivity with common tools. Let's get started.

**Scene 2**

> On-screen: IP Addresses & CIDR

Now let's talk about IP Addresses and CIDR. Every cloud architecture is built on networking. When something 'can't connect', a DevOps engineer must know whether it's DNS, routing, a firewall or the app itself. The table on screen covers IPv4 address, Private ranges, Public IP and CIDR or 16.

**Scene 3**

> On-screen: Ports & Protocols

Moving on to Ports and Protocols. The table on screen covers 22, 53, 80 and 443.

**Scene 4**

> On-screen: The Path of a Web Request

Let's look at The Path of a Web Request. Here are the key steps. One: Browser asks DNS for the IP of shop.example.ng. Two: Browser opens a TCP connection to that IP on port 443. Three: TLS handshake creates an encrypted connection. Four: Request passes cloud firewall. Did you know: Every step is a possible failure point. Thinking in this order — DNS, network, firewall, proxy, app, database — is how experienced engineers troubleshoot quickly.

**Scene 5**

> On-screen: Firewalls: Security Groups, NACLs & ufw

Next: Firewalls: Security Groups, NACLs and ufw. The table on screen covers Load balancer SG, App server SG, Database SG and Admin access. Be careful: 0 or 0 is a classic breach cause. Databases belong in private subnets, reachable only from the app.

**Scene 6**

> On-screen: Troubleshooting Tools

Now let's talk about Troubleshooting Tools. Follow along with the example on screen. In the industry: 'It works on localhost but not from the internet' is one of the most common DevOps tickets. 1 only, or a missing firewall rule.

**Scene 7**

> On-screen: Class Work & Practical · Network troubleshooting lab

In class, you'll do a quick activity: Subnet plan. Then it's your turn with the practical: Network troubleshooting lab. You'll on your lab server, run a small app on port 3000, use ss -tulpn to confirm it's listening and on which address and try reaching it from your laptop; fix the bind address and firewall. What you'll submit: subnet or security group plan and a troubleshooting log with commands and findings.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — DNS, Domains & HTTPS/TLS.

Let's recap. Today we covered IP addresses and CIDR, ports and protocols, the path of a web request, firewalls and security groups and troubleshooting tools. Remember: troubleshoot in request order, keep databases private and check what address the app binds to. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: DNS, Domains and HTTPS or TLS. See you there!

### M2-L4 — DNS, Domains & HTTPS/TLS

*8 scenes · ~495 words · ~3:18 min*

**Scene 1**

> On-screen: Module 2 · Lesson 4 · DNS, Domains & HTTPS/TLS · Pointing domains at servers and securing traffic with certificates

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 2, Lesson 4: DNS, Domains and HTTPS or TLS — pointing domains at servers and securing traffic with certificates. By the end of this lesson, you'll be able to explain how DNS resolution works, configure common DNS records (A, AAAA, CNAME, MX, TXT), explain how TLS secures HTTPS and obtain and renew free certificates with Let's Encrypt. Let's get started.

**Scene 2**

> On-screen: How DNS Works

Moving on to How DNS Works. ng into IP addresses. When DNS breaks, everything looks 'down' even if servers are fine. Here are the key steps. One: Your device asks a recursive resolver. Two: The resolver asks a root server where.ng lives. Three: It asks the.ng TLD servers where example.ng lives. Four: It asks the domain's authoritative nameservers for the record. Did you know: ng domains are managed by NiRA (Nigeria Internet Registration Association) and sold through accredited registrars. ng domains.

**Scene 3**

> On-screen: DNS Record Types

Let's look at DNS Record Types. The table on screen covers A, AAAA, CNAME and MX. Pro tip: Lower the TTL (for example to 300 seconds) a day before migrating a site, so changes spread quickly. Raise it again afterwards.

**Scene 4**

> On-screen: Managing DNS

Next: Managing DNS. Key points to remember. One: Buy the domain at a registrar; manage DNS at the registrar. Two: Cloudflare also offers CDN, DDoS protection and free TLS at the edge. Three: Use dig to verify. Four: Check propagation from multiple locations. Be careful: Don't put a CNAME at the root (apex) of a domain alongside other records — use an A record or a provider ALIAS or flattening feature instead.

**Scene 5**

> On-screen: HTTPS & TLS

Now let's talk about HTTPS and TLS. TLS encrypts traffic between browser and server, proves the server's identity with a certificate, and prevents tampering. HTTPS is simply HTTP over TLS. The table on screen covers Certificate, Private key, Certificate chain and TLS handshake.

**Scene 6**

> On-screen: Free Certificates with Let's Encrypt

Moving on to Free Certificates with Let's Encrypt. Follow along with the example on screen. Pro tip: On AWS, use AWS Certificate Manager (ACM) for free certificates on load balancers and CloudFront — renewal is automatic. In the industry: Expired certificates cause real outages at big companies every year. Automate renewal and set up expiry monitoring.

**Scene 7**

> On-screen: Class Work & Practical · Domain + HTTPS

In class, you'll do a quick activity: DNS detective. Then it's your turn with the practical: Domain plus HTTPS. You'll get a domain or a free subdomain, create an A record pointing to your lab server and verify with dig and a propagation checker. What you'll submit: screenshots of DNS records, dig output, HTTPS padlock and renewal test.

**Scene 8**

> On-screen: Recap · Next: Lesson 5 — Mini-Project: Deploy a Production Web App with Nginx & HTTPS.

Let's recap. Today we covered how DNS resolution works, DNS record types, managing DNS, HTTPS and TLS and let's Encrypt certificates. Remember: lower TTL before migrations, secure your registrar with MFA and automate certificate renewal. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Mini-Project: Deploy a Production Web App with Nginx and HTTPS. See you there!

### M2-L5 — Mini-Project: Deploy a Production Web App with Nginx & HTTPS

*8 scenes · ~435 words · ~2:54 min*

**Scene 1**

> On-screen: Module 2 · Lesson 5 · Mini-Project: Deploy a Production Web App with Nginx & HTTPS · Basic tier project — a hardened Linux server running a real app behind a reverse proxy

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 2, Lesson 5: Mini-Project: Deploy a Production Web App with Nginx and HTTPS — basic tier project — a hardened Linux server running a real app behind a reverse proxy. By the end of this lesson, you'll be able to configure Nginx as a reverse proxy for an application, deploy an app as a managed systemd service, secure the server with HTTPS, firewalls and hardening and document the deployment as a professional runbook. Let's get started.

**Scene 2**

> On-screen: Project Brief

Let's look at Project Brief. js, Python or a static site plus API) to a Linux server — the way many Nigerian startups and agencies still run production. It must be secure, use HTTPS and survive reboots. The table on screen covers 1. Hardened server, 2. App service, 3. Reverse proxy and 4. HTTPS.

**Scene 3**

> On-screen: What a Reverse Proxy Does

Next: What a Reverse Proxy Does. Follow along with the example on screen. The table on screen covers Terminates TLS, Routes by domain or path, Serves static files and Adds headers, compression, caching.

**Scene 4**

> On-screen: Deployment Steps

Now let's talk about Deployment Steps. Follow along with the example on screen. Pro tip: Always run sudo nginx -t before reloading. A typo in config can take every site on the server down.

**Scene 5**

> On-screen: Quality & Security Checklist

Moving on to Quality and Security Checklist. Key points to remember. One: App listens on 127.0.0.1 only; only 22. Two: HTTP redirects to HTTPS; SSL Labs grade A or better. Three: App survives sudo reboot. Four: Secrets in an environment file with 600 permissions. In the industry: This is exactly what many junior DevOps and backend roles in Nigeria involve — deploying and securing apps on VPS servers.

**Scene 6**

> On-screen: Assessment Rubric

Let's look at Assessment Rubric. The table on screen covers Server hardening, App service, Reverse proxy and HTTPS and Troubleshooting and logs.

**Scene 7**

> On-screen: Class Work & Practical · Submit the Basic mini-project

In class, you'll do a quick activity: Break and fix. Then it's your turn with the practical: Submit the Basic mini-project. You'll deploy your app meeting all 6 deliverables, run an SSL Labs test and screenshot the grade and reboot the server and prove everything comes back. What you'll submit: live HTTPS URL, SSL Labs result, reboot proof and runbook in GitHub.

**Scene 8**

> On-screen: Recap · Next: Module 3 — Containerization Mastery with Docker & Multi-Container Compose.

Let's recap. Today we covered project brief, what a reverse proxy does, deployment steps, quality and security checklist and assessment rubric. Remember: run nginx -t before reload, bind apps to localhost and prove it survives a reboot. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 3, Containerization Mastery with Docker and Multi-Container Compose. See you there!

## Module 3: (Standard Tier): Containerization Mastery with Docker & Multi-Container Compose

### M3-L1 — Containers & Docker Fundamentals

*8 scenes · ~479 words · ~3:12 min*

**Scene 1**

> On-screen: Module 3 · Lesson 1 · Containers & Docker Fundamentals · Why containers changed deployment, and how Docker works

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 3, Lesson 1: Containers and Docker Fundamentals — why containers changed deployment, and how Docker works. By the end of this lesson, you'll be able to explain containers versus virtual machines, describe images, containers, registries and layers, run, inspect and manage containers with the Docker CLI and debug a running container. Let's get started.

**Scene 2**

> On-screen: The Problem Containers Solve

Next: The Problem Containers Solve. "It works on my machine" used to be the most expensive sentence in software. Containers package an app with its runtime, libraries and config so it runs the same on a laptop in Yaba, a CI runner and a production cluster in Frankfurt. The table on screen covers Includes, Size, Start time and Density. Did you know: Containers are built on Linux kernel features — namespaces (isolation of processes, network, filesystem) and cgroups (limits on CPU and memory). Docker made them easy to use.

**Scene 3**

> On-screen: Core Concepts

Now let's talk about Core Concepts. The table on screen covers Image, Container, Dockerfile and Layer. Pro tip: Install Docker Desktop (Windows or macOS, with WSL2 on Windows) or Docker Engine on Linux. Check with docker version and docker run hello-world.

**Scene 4**

> On-screen: Running Containers

Moving on to Running Containers. Follow along with the example on screen. Be careful: Avoid the latest tag in production. It changes silently, so two servers can run different code. Pin versions.

**Scene 5**

> On-screen: Inspecting & Debugging

Let's look at Inspecting and Debugging. Follow along with the example on screen. Here are the key steps. One: Container exits immediately? Check docker logs <name>. Two: Port not reachable? Check the -p mapping and that the app listens. Three: Out of memory? Look for exit code 137 in docker ps -a.

**Scene 6**

> On-screen: Containers Are Ephemeral

Next: Containers Are Ephemeral. Treat containers as cattle, not pets. You don't fix a running container by hand — you change the image, rebuild and replace it. Anything written inside a container is lost when it's removed, unless stored in a volume. Key points to remember. One: One main process per container. Two: Configuration through environment variables. Three: Logs to stdout or stderr, not files. Four: Persistent data in volumes or managed services.

**Scene 7**

> On-screen: Class Work & Practical · Docker CLI drills

In class, you'll do a quick activity: Container versus VM debate. Then it's your turn with the practical: Docker CLI drills. You'll run Nginx, Postgres and Redis containers with pinned versions, map ports, set environment variables and memory limits and exec into each, read logs and inspect config. What you'll submit: command log with screenshots and a short debugging write-up.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Writing Production-Grade Dockerfiles.

Let's recap. Today we covered the problem containers solve, images, containers, layers and registries, running containers, inspecting and debugging and containers as ephemeral. Remember: pin image versions, read logs first and rebuild, don't patch live. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Writing Production-Grade Dockerfiles. See you there!

### M3-L2 — Writing Production-Grade Dockerfiles

*8 scenes · ~416 words · ~2:46 min*

**Scene 1**

> On-screen: Module 3 · Lesson 2 · Writing Production-Grade Dockerfiles · Small, fast, secure images with multi-stage builds

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 3, Lesson 2: Writing Production-Grade Dockerfiles — small, fast, secure images with multi-stage builds. By the end of this lesson, you'll be able to write a Dockerfile using core instructions, use layer caching and.dockerignore to speed up builds, shrink and harden images with multi-stage builds and non-root users and tag and push images to a registry. Let's get started.

**Scene 2**

> On-screen: Dockerfile Instructions

Now let's talk about Dockerfile Instructions. A Dockerfile is your app's build recipe. 5 GB images full of build tools and secrets. The table on screen covers FROM, WORKDIR, COPY and RUN.

**Scene 3**

> On-screen: Layer Caching

Moving on to Layer Caching. Docker caches each layer. If a layer's inputs haven't changed, it's reused. So copy dependency files first, install, then copy source code — changing code won't re-download every package. Be careful: dockerignore, COPY.. env file and secrets into the image — and anyone who pulls it can read them.

**Scene 4**

> On-screen: Multi-Stage Builds

Let's look at Multi-Stage Builds. The build stage has compilers and dev dependencies; the final image only contains what runs in production. Go and Rust apps can even use scratch or distroless images of a few megabytes.

**Scene 5**

> On-screen: Security Best Practices

Next: Security Best Practices. Key points to remember. One: Use small, official base images. Two: Run as a non-root user. Three: Never put secrets in the Dockerfile or image. Four: Install only what you need; remove package caches.

**Scene 6**

> On-screen: Build, Tag & Push

Now let's talk about Build, Tag and Push. Follow along with the example on screen. Pro tip: 2) and the Git commit SHA. When something breaks, you'll know exactly which code is running. In the industry: Shrinking images cuts build time, registry costs and attack surface. 1 GB to 140 MB) is a great portfolio talking point.

**Scene 7**

> On-screen: Class Work & Practical · Containerise your app

In class, you'll do a quick activity: Dockerfile review. Then it's your turn with the practical: Containerise your app. You'll containerise the app from your Module 2 mini-project, write a multi-stage Dockerfile with a non-root user and healthcheck and add a.dockerignore and measure image size before and after optimisation. What you'll submit: dockerfile, size comparison, scan report summary and registry link.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Volumes, Networks & Registries.

Let's recap. Today we covered dockerfile instructions, layer caching and.dockerignore, multi-stage builds, security best practices and build, tag and push. Remember: copy dependency files first, run as non-root and never bake secrets into images. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Volumes, Networks and Registries. See you there!

### M3-L3 — Volumes, Networks & Registries

*8 scenes · ~424 words · ~2:50 min*

**Scene 1**

> On-screen: Module 3 · Lesson 3 · Volumes, Networks & Registries · Persisting data and letting containers talk to each other

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 3, Lesson 3: Volumes, Networks and Registries — persisting data and letting containers talk to each other. By the end of this lesson, you'll be able to persist data with volumes and bind mounts, connect containers with user-defined networks, use private registries such as ECR and GHCR and manage configuration and secrets for containers. Let's get started.

**Scene 2**

> On-screen: Persisting Data

Moving on to Persisting Data. Containers are disposable, but your customers' data isn't. Volumes store data outside the container lifecycle so you can upgrade or replace containers safely. The table on screen covers Named volume, Bind mount and tmpfs.

**Scene 3**

> On-screen: Backing Up Volumes

Let's look at Backing Up Volumes. Follow along with the example on screen. Pro tip: In production on the cloud, prefer managed databases (RDS, Cloud SQL, Supabase) — backups, patching and failover are handled for you.

**Scene 4**

> On-screen: Container Networking

Next: Container Networking. Follow along with the example on screen. The table on screen covers bridge, user-defined bridge, host and none. Did you know: Only publish (-p) the ports users need. The database above has no -p, so it's reachable from the API but not from the internet.

**Scene 5**

> On-screen: Registries

Now let's talk about Registries. Follow along with the example on screen. The table on screen covers Docker Hub, GitHub Container Registry, AWS ECR and Google Artifact Registry or Azure ACR. Pro tip: Enable image scanning on push and lifecycle policies (for example keep the last 20 images) in ECR to control cost and risk.

**Scene 6**

> On-screen: Configuration & Secrets

Moving on to Configuration and Secrets. The table on screen covers -e or --env-file, Docker or Compose secrets, Cloud secret managers and Kubernetes Secrets. In the industry: Leaked API keys for payment gateways like Paystack or Flutterwave can drain real money. Production teams keep keys in secret managers and rotate them on any suspicion of exposure.

**Scene 7**

> On-screen: Class Work & Practical · Two-container app by hand

In class, you'll do a quick activity: Persistence proof. Then it's your turn with the practical: Two-container app by hand. You'll create a user-defined network, run Postgres and run your API on the same network using the container name as. What you'll submit: commands, screenshots of the working app and restore proof, plus registry link.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — Multi-Container Apps with Docker Compose.

Let's recap. Today we covered volumes and bind mounts, backing up volumes, container networking, registries and configuration and secrets. Remember: use user-defined networks, don't publish database ports and test restores, not just backups. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Multi-Container Apps with Docker Compose. See you there!

### M3-L4 — Multi-Container Apps with Docker Compose

*8 scenes · ~423 words · ~2:49 min*

**Scene 1**

> On-screen: Module 3 · Lesson 4 · Multi-Container Apps with Docker Compose · Defining whole application stacks in one file

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 3, Lesson 4: Multi-Container Apps with Docker Compose — defining whole application stacks in one file. By the end of this lesson, you'll be able to write a compose.yaml for a multi-service app, use healthchecks, dependencies, volumes and env files, use Compose for local development and small production servers and know when to move beyond Compose. Let's get started.

**Scene 2**

> On-screen: Why Compose?

Let's look at Why Compose. Real apps are several services — web, API, database, cache, worker. Typing long docker run commands doesn't scale. Docker Compose describes the whole stack in one YAML file you commit to Git. Pro tip: Use docker compose (v2, built into Docker) — the older docker-compose command is deprecated.

**Scene 3**

> On-screen: A Full Stack compose.yaml

Next: A Full Stack compose.yaml. Follow along with the example on screen.

**Scene 4**

> On-screen: Key Compose Features

Now let's talk about Key Compose Features. The table on screen covers Default network, depends_on plus condition, restart and ${VAR} +.env. Be careful: example with placeholder values instead.

**Scene 5**

> On-screen: Compose in Development vs Production

Moving on to Compose in Development versus Production. Many Nigerian startups and agencies run production on a single VPS with Compose — it's simple and cheap. It's a valid choice until you need multi-server high availability or auto-scaling. The table on screen covers Bind-mount source code for hot reload, Expose DB ports for local tools, Debug logging and docker compose up --build.

**Scene 6**

> On-screen: When to Move Beyond Compose

Let's look at When to Move Beyond Compose. The table on screen covers Run across many servers with self-healing, Simple managed containers on AWS, Serverless containers that scale to zero and Push-to-deploy platform. In the industry: yaml lets a new developer run the whole system with one command on day one. Teams value engineers who make onboarding that easy.

**Scene 7**

> On-screen: Class Work & Practical · Compose your full stack

In class, you'll do a quick activity: Read the stack. Then it's your turn with the practical: Compose your full stack. You'll write a compose.yaml for your app, add healthchecks, restart policies, a named volume and a.env.example and run it locally, then on your lab server using images pulled. What you'll submit: repo with compose.yaml,.env.example and README; live HTTPS URL on your server.

**Scene 8**

> On-screen: Recap · Next: Module 4 — Version Control Workflows & Automated CI/CD Pipelines (GitHub Actions).

Let's recap. Today we covered why Compose, A full-stack compose.yaml, key Compose features, development versus production and when to move beyond Compose. Remember: use healthcheck conditions, never commit.env and pull versioned images in production. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 4, Version Control Workflows and Automated CI or CD Pipelines (GitHub Actions). See you there!

## Module 4: (Standard Tier): Version Control Workflows & Automated CI/CD Pipelines (GitHub Actions)

### M4-L1 — Git Workflows for Teams

*8 scenes · ~431 words · ~2:52 min*

**Scene 1**

> On-screen: Module 4 · Lesson 1 · Git Workflows for Teams · Branching strategies, pull requests and code review

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 4, Lesson 1: Git Workflows for Teams — branching strategies, pull requests and code review. By the end of this lesson, you'll be able to use Git confidently for daily work, compare GitFlow, GitHub Flow and trunk-based development, run an effective pull request and code review process and protect the main branch and write good commits. Let's get started.

**Scene 2**

> On-screen: Git as the Source of Truth

Next: Git as the Source of Truth. In DevOps, everything lives in Git — app code, Dockerfiles, pipelines, infrastructure and even documentation. If it isn't in Git, it doesn't exist, can't be reviewed and can't be rolled back. Be careful: Never git push --force to a shared branch like main. Use git revert to undo published commits.

**Scene 3**

> On-screen: Branching Strategies

Now let's talk about Branching Strategies. The table on screen covers GitFlow, GitHub Flow and Trunk-based. Pro tip: Most modern web teams use GitHub Flow or trunk-based development. Short-lived branches mean fewer painful merge conflicts.

**Scene 4**

> On-screen: Pull Requests & Code Review

Moving on to Pull Requests and Code Review. Key points to remember. One: Small PRs. Two: Clear title and description. Three: Linked issue or ticket. Four: CI checks pass before review. Did you know: Linters and formatters in CI handle style automatically, so human reviewers can focus on design and correctness.

**Scene 5**

> On-screen: Protecting Main

Let's look at Protecting Main. Use rulesets or branch protection on GitHub (or protected branches on GitLab). They turn good habits into enforced rules. The table on screen covers Require pull request before merging, Require approvals, Require status checks and CODEOWNERS.

**Scene 6**

> On-screen: Commit Messages & Versioning

Next: Commit Messages and Versioning. PATCH) tells users what changed. Tools like release-please or semantic-release can generate versions and changelogs from conventional commits. The table on screen covers feat, fix, chore and docs. In the industry: ' Clear, confident answers signal real team experience.

**Scene 7**

> On-screen: Class Work & Practical · Professional repo setup

In class, you'll do a quick activity: Team Git simulation. Then it's your turn with the practical: Professional repo setup. You'll set up your project repo with branch protection on main, add CODEOWNERS, a PR template and an issue template and make 3 changes via PRs using conventional commits. What you'll submit: repo link showing protection rules, templates and PR history.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Continuous Integration with GitHub Actions.

Let's recap. Today we covered git as the source of truth, branching strategies, pull requests and code review, protecting main and commit messages and versioning. Remember: keep PRs small, revert, don't force-push and enforce rules with branch protection. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Continuous Integration with GitHub Actions. See you there!

### M4-L2 — Continuous Integration with GitHub Actions

*8 scenes · ~416 words · ~2:46 min*

**Scene 1**

> On-screen: Module 4 · Lesson 2 · Continuous Integration with GitHub Actions · Automatically building, linting and testing every change

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 4, Lesson 2: Continuous Integration with GitHub Actions — automatically building, linting and testing every change. By the end of this lesson, you'll be able to explain CI and its benefits, write GitHub Actions workflows with jobs, steps and triggers, use caching, matrices and artifacts and make pipelines fast and reliable. Let's get started.

**Scene 2**

> On-screen: What CI Means

Now let's talk about What CI Means. Continuous Integration means every push and pull request is automatically built and tested. Bugs are caught in minutes — on the PR — instead of in production on a Friday night. The table on screen covers Install and build, Lint and format, Unit tests and Integration tests.

**Scene 3**

> On-screen: GitHub Actions Building Blocks

Moving on to GitHub Actions Building Blocks. The table on screen covers Workflow, Event, Job and Step. Pro tip: Public repos get free GitHub-hosted minutes; private repos get a free monthly allowance. Watch usage on the billing page.

**Scene 4**

> On-screen: A Real CI Workflow

Let's look at A Real CI Workflow. Follow along with the example on screen.

**Scene 5**

> On-screen: Speed & Reliability

Next: Speed and Reliability. Follow along with the example on screen. The table on screen covers Dependency caching, Docker layer cache, Matrix builds and Path filters. Be careful: Flaky tests destroy trust in CI — people start ignoring red builds. Fix or quarantine flaky tests quickly.

**Scene 6**

> On-screen: Reusable & Secure Workflows

Now let's talk about Reusable and Secure Workflows. Key points to remember. One: Pin third-party actions to a version or commit SHA. Two: Set least-privilege permissions. Three: Use reusable workflows. Four: Don't expose secrets to pull requests from forks. In the industry: GitHub Actions is the most widely used CI tool in Nigerian startups; GitLab CI, Jenkins, CircleCI and Azure DevOps also appear in bank and enterprise roles.

**Scene 7**

> On-screen: Class Work & Practical · Build your CI

In class, you'll do a quick activity: Pipeline design. Then it's your turn with the practical: Build your CI. You'll add a CI workflow to your project repo, add caching and concurrency cancellation and make CI a required status check on main. What you'll submit: repo link with green CI, a screenshot of a blocked PR and the README badge.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Continuous Delivery: Building & Deploying Containers.

Let's recap. Today we covered what CI means, gitHub Actions building blocks, A real CI workflow, speed and reliability and reusable and secure workflows. Remember: cheap checks first, cache dependencies and make CI a required check. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Continuous Delivery: Building and Deploying Containers. See you there!

### M4-L3 — Continuous Delivery: Building & Deploying Containers

*8 scenes · ~455 words · ~3:02 min*

**Scene 1**

> On-screen: Module 4 · Lesson 3 · Continuous Delivery: Building & Deploying Containers · From merged code to a running release, automatically

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 4, Lesson 3: Continuous Delivery: Building and Deploying Containers — from merged code to a running release, automatically. By the end of this lesson, you'll be able to explain continuous delivery versus continuous deployment, build and push versioned images in a pipeline, deploy automatically to servers or managed platforms and use environments, approvals and rollbacks. Let's get started.

**Scene 2**

> On-screen: Delivery vs Deployment

Moving on to Delivery versus Deployment. CI proves the code works. CD gets it to users. The goal: any merged change can be in production in minutes, safely and repeatably — no one copying files by hand at midnight. The table on screen covers Continuous Delivery, Continuous Deployment and Environments.

**Scene 3**

> On-screen: Build & Push Images in CI

Let's look at Build and Push Images in CI. Follow along with the example on screen. Pro tip: Build the image once and promote the same image through staging and production. Rebuilding per environment risks shipping something you didn't test.

**Scene 4**

> On-screen: Deployment Targets

Next: Deployment Targets. Follow along with the example on screen. The table on screen covers VPS with Compose, AWS ECS, Google Cloud Run or App Runner and Kubernetes.

**Scene 5**

> On-screen: Environments, Approvals & Cloud Auth

Now let's talk about Environments, Approvals and Cloud Auth. Follow along with the example on screen. Key points to remember. One: GitHub Environments hold per-environment secrets and can require reviewers before a production. Two: OIDC federation. Three: Deploy to staging automatically; promote to production after checks or approval. Four: Run smoke tests after every deploy.

**Scene 6**

> On-screen: Release Strategies & Rollback

Moving on to Release Strategies and Rollback. Rollback should be one command or click: redeploy the previous image tag. Because every image is tagged with its commit SHA, you always know what to roll back to. Database migrations must be backwards-compatible so rollbacks don't break. The table on screen covers Recreate, Rolling, Blue or green and Canary. In the industry: DORA metrics — deployment frequency, lead time for changes, change failure rate and time to restore — are how engineering leaders measure delivery performance. Good CD improves all four.

**Scene 7**

> On-screen: Class Work & Practical · Automated deployment

In class, you'll do a quick activity: Choose a release strategy. Then it's your turn with the practical: Automated deployment. You'll extend your pipeline, deploy automatically to staging and add a production environment with required approval. What you'll submit: workflow files, a successful deploy run screenshot and rollback instructions in README.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — Pipeline Security, Secrets & DevSecOps.

Let's recap. Today we covered delivery versus deployment, building and pushing images in CI, deployment targets, environments, approvals and OIDC and release strategies and rollback. Remember: build once, promote everywhere, smoke test after deploy and make rollback one step. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Pipeline Security, Secrets and DevSecOps. See you there!

### M4-L4 — Pipeline Security, Secrets & DevSecOps

*8 scenes · ~480 words · ~3:12 min*

**Scene 1**

> On-screen: Module 4 · Lesson 4 · Pipeline Security, Secrets & DevSecOps · Shifting security left without slowing delivery

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 4, Lesson 4: Pipeline Security, Secrets and DevSecOps — shifting security left without slowing delivery. By the end of this lesson, you'll be able to explain DevSecOps and 'shift-left' security, manage secrets safely in pipelines, add dependency, code, secret and image scanning to CI and protect the software supply chain. Let's get started.

**Scene 2**

> On-screen: What DevSecOps Means

Let's look at What DevSecOps Means. DevSecOps builds security into every stage of delivery instead of a final check before launch. Finding a vulnerability on a pull request costs minutes; finding it after a breach can cost the business. The table on screen covers Code, Build, Package and Deploy.

**Scene 3**

> On-screen: Secrets in Pipelines

Next: Secrets in Pipelines. Key points to remember. One: Store secrets in GitHub Secrets or Environments or a secrets manager. Two: Prefer OIDC short-lived credentials over long-lived cloud keys. Three: Scope secrets to environments. Four: Never echo secrets in logs; GitHub masks known secrets but not derived. Be careful: Bots scan public GitHub for leaked keys within minutes. If you commit a secret, deleting the commit isn't enough — rotate the key immediately.

**Scene 4**

> On-screen: Scanning in CI

Now let's talk about Scanning in CI. Follow along with the example on screen. The table on screen covers Secret scanning, SCA, SAST and Image scanning.

**Scene 5**

> On-screen: Supply Chain Security

Moving on to Supply Chain Security. Key points to remember. One: Pin actions and base images to versions or digests. Two: Use Dependabot or Renovate to keep dependencies patched with automated PRs. Three: Generate an SBOM. Four: Sign images. Did you know: Supply-chain attacks — compromised packages or CI tools — have hit thousands of companies worldwide. Pinning and least privilege limit the damage.

**Scene 6**

> On-screen: Balancing Security & Speed

Let's look at Balancing Security and Speed. The table on screen covers Ignore unfixed CVEs, Fast scans on PRs, deeper scans nightly and Track exceptions with expiry dates. In the industry: Nigerian banks and fintechs operate under CBN and PCI DSS requirements, and NDPA 2023 applies to personal data. DevSecOps engineers who can show automated security evidence are in strong demand.

**Scene 7**

> On-screen: Class Work & Practical · Secure your pipeline

In class, you'll do a quick activity: Leak response drill. Then it's your turn with the practical: Secure your pipeline. You'll enable Dependabot, secret scanning and push protection on your repo, add Gitleaks, CodeQL or Semgrep, and Trivy image scanning to CI and fail builds on critical or high findings; fix or document at least. What you'll submit: updated workflows, scan results before or after and SECURITY.md.

**Scene 8**

> On-screen: Recap · Next: Lesson 5 — Mini-Project: End-to-End CI/CD Pipeline for a Containerised App.

Let's recap. Today we covered what DevSecOps means, secrets in pipelines, scanning in CI, supply chain security and balancing security and speed. Remember: rotate leaked keys immediately, block on critical or high and pin and least-privilege everything. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Mini-Project: End-to-End CI or CD Pipeline for a Containerised App. See you there!

### M4-L5 — Mini-Project: End-to-End CI/CD Pipeline for a Containerised App

*8 scenes · ~431 words · ~2:52 min*

**Scene 1**

> On-screen: Module 4 · Lesson 5 · Mini-Project: End-to-End CI/CD Pipeline for a Containerised App · Standard tier project — from pull request to production, automated and secure

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 4, Lesson 5: Mini-Project: End-to-End CI or CD Pipeline for a Containerised App — standard tier project — from pull request to production, automated and secure. By the end of this lesson, you'll be able to build a complete, secure CI or CD pipeline, deploy a containerised multi-service app automatically, demonstrate approvals, smoke tests and rollback and document and present the pipeline professionally. Let's get started.

**Scene 2**

> On-screen: Project Brief

Next: Project Brief. You'll take your Compose-based app from Module 3 and give it a production-grade delivery pipeline: every PR tested and scanned, every merge built and shipped to staging, production behind an approval, and rollback in one step. The table on screen covers 1. Repo hygiene, 2. CI, 3. Security and 4. Build.

**Scene 3**

> On-screen: Reference Pipeline

Now let's talk about Reference Pipeline. Follow along with the example on screen. Pro tip: sh TAG) that the pipeline calls. You can then run the same script by hand during an emergency.

**Scene 4**

> On-screen: Building It Step by Step

Moving on to Building It Step by Step. Here are the key steps. One: Start with CI on pull requests and make it required. Two: Add security scans; tune thresholds until the pipeline is green. Three: Add the build-and-push job on main with SHA tags. Four: Set up staging. Be careful: Use test keys for any payment integration in staging. Never put live payment keys in a learning project.

**Scene 5**

> On-screen: Quality Checklist

Let's look at Quality Checklist. Key points to remember. One: No secrets in the repo or logs; OIDC or scoped SSH key. Two: PR pipeline under ~10 minutes. Three: Staging and production use the same image. Four: Smoke tests fail the pipeline on a bad deploy. In the industry: A working pipeline with a live demo is one of the strongest junior DevOps portfolio pieces.

**Scene 6**

> On-screen: Assessment Rubric

Next: Assessment Rubric. The table on screen covers CI quality, Security, Build and CD and Reliability.

**Scene 7**

> On-screen: Class Work & Practical · Submit the Standard mini-project

In class, you'll do a quick activity: Pipeline peer review. Then it's your turn with the practical: Submit the Standard mini-project. You'll complete all 7 deliverables, record a 5-minute demo and publish the repo with README and pipeline diagram. What you'll submit: repo link, demo video and README with pipeline diagram and metrics.

**Scene 8**

> On-screen: Recap · Next: Module 5 — Infrastructure-as-Code (IaC) with Terraform.

Let's recap. Today we covered project brief, reference pipeline, step-by-step build, quality checklist and assessment rubric. Remember: put deploy logic in a script, same image everywhere and rehearse rollback. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 5, Infrastructure-as-Code (IaC) with Terraform. See you there!

## Module 5: (Advance Tier): Infrastructure-as-Code (IaC) with Terraform

### M5-L1 — Infrastructure-as-Code & Terraform Basics

*8 scenes · ~418 words · ~2:47 min*

**Scene 1**

> On-screen: Module 5 · Lesson 1 · Infrastructure-as-Code & Terraform Basics · Describing cloud infrastructure in code you can review and repeat

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 5, Lesson 1: Infrastructure-as-Code and Terraform Basics — describing cloud infrastructure in code you can review and repeat. By the end of this lesson, you'll be able to explain the benefits of Infrastructure-as-Code, understand Terraform's providers, resources and workflow, write, plan, apply and destroy simple infrastructure and read a Terraform plan confidently. Let's get started.

**Scene 2**

> On-screen: Why Infrastructure-as-Code?

Now let's talk about Why Infrastructure-as-Code. Clicking around the AWS console works once. But can you rebuild it identically for staging? Explain who changed a security group last Tuesday? Infrastructure-as-Code (IaC) puts infrastructure in Git, so it's reviewed, versioned and repeatable. The table on screen covers Manual, error-prone, No history, Hard to copy to new environments and Drift goes unnoticed.

**Scene 3**

> On-screen: How Terraform Works

Moving on to How Terraform Works. Follow along with the example on screen. The table on screen covers Provider, Resource, Data source and State.

**Scene 4**

> On-screen: Your First Configuration

Let's look at Your First Configuration. Follow along with the example on screen. Pro tip: id — referencing one resource from another creates an implicit dependency, so Terraform creates them in the right order.

**Scene 5**

> On-screen: Reading a Plan

Next: Reading a Plan. Follow along with the example on screen. The table on screen covers +, ~, - and - or +. Be careful: A - or plus on a database or a resource holding data can mean data loss. Always read the plan before typing yes, and use prevent_destroy lifecycle rules on critical resources.

**Scene 6**

> On-screen: Terraform Beyond AWS

Now let's talk about Terraform Beyond AWS. Key points to remember. One: Cloudflare provider. Two: GitHub provider. Three: Google or Azure providers. Four: Datadog or Grafana providers. In the industry: Terraform appears in most DevOps and cloud engineer job descriptions, from Lagos fintechs to remote global roles. The HashiCorp Terraform Associate certification is a respected entry credential.

**Scene 7**

> On-screen: Class Work & Practical · First Terraform project

In class, you'll do a quick activity: Plan reading. Then it's your turn with the practical: First Terraform project. You'll install Terraform, create a private, encrypted S3 bucket with versioning and tags and run fmt, validate, plan and apply; screenshot the plan. What you'll submit: terraform code in your repo with plan or apply or destroy screenshots.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Variables, State & Modules.

Let's recap. Today we covered why Infrastructure-as-Code, how Terraform works, your first configuration, reading a plan and terraform beyond AWS. Remember: always read the plan, tag everything and protect critical resources. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Variables, State and Modules. See you there!

### M5-L2 — Variables, State & Modules

*8 scenes · ~437 words · ~2:55 min*

**Scene 1**

> On-screen: Module 5 · Lesson 2 · Variables, State & Modules · Writing reusable Terraform and understanding its state

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 5, Lesson 2: Variables, State and Modules — writing reusable Terraform and understanding its state. By the end of this lesson, you'll be able to use variables, locals and outputs, explain Terraform state and why it matters, create and use reusable modules and import existing resources and handle drift. Let's get started.

**Scene 2**

> On-screen: Variables, Locals & Outputs

Moving on to Variables, Locals and Outputs. Hard-coded values make Terraform impossible to reuse. Variables let the same code build dev, staging and production with different sizes and names.

**Scene 3**

> On-screen: Understanding State

Let's look at Understanding State. Terraform stores a state file mapping your code to real resources (IDs, attributes). Every plan compares code ↔ state ↔ reality. Lose or corrupt the state and Terraform no longer knows what it manages. The table on screen covers Never edit state by hand, Never commit state to Git, Use remote state for teams and Enable locking.

**Scene 4**

> On-screen: Modules

Next: Modules. A module is a folder of Terraform code with inputs (variables) and outputs. Write once, reuse across environments and projects — like a function. Pro tip: The public Terraform Registry has well-tested community modules (for example terraform-aws-modules or vpc or aws). Pin module versions just like provider versions.

**Scene 5**

> On-screen: Loops, Conditionals & Expressions

Now let's talk about Loops, Conditionals and Expressions. Follow along with the example on screen. Pro tip: Prefer for_each over count for collections. With count, removing one item from the middle of a list can shift indexes and recreate resources.

**Scene 6**

> On-screen: Import & Drift

Moving on to Import and Drift. Drift happens when someone changes infrastructure outside Terraform. terraform plan reveals it. Fix by updating code to match (if the change was intended) or re-applying to undo it — and restrict console write access so drift stops. In the industry: Many Nigerian companies started on ClickOps. Importing existing infrastructure into Terraform is a very common real-world task for new DevOps hires.

**Scene 7**

> On-screen: Class Work & Practical · Build a reusable module

In class, you'll do a quick activity: Refactor to variables. Then it's your turn with the practical: Build a reusable module. You'll create a static-site module, use it twice for staging and prod with different variables and create a bucket manually in the console, then import it. What you'll submit: module code, two environment folders, import and drift screenshots.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Remote State, Workspaces & Terraform in CI/CD.

Let's recap. Today we covered variables, locals and outputs, understanding state, modules, loops and conditionals and import and drift. Remember: never commit state, prefer for_each and pin module versions. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Remote State, Workspaces and Terraform in CI or CD. See you there!

### M5-L3 — Remote State, Workspaces & Terraform in CI/CD

*8 scenes · ~471 words · ~3:08 min*

**Scene 1**

> On-screen: Module 5 · Lesson 3 · Remote State, Workspaces & Terraform in CI/CD · Running Terraform safely as a team

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 5, Lesson 3: Remote State, Workspaces and Terraform in CI or CD — running Terraform safely as a team. By the end of this lesson, you'll be able to configure an S3 remote backend with locking, separate environments safely, run plan on PRs and apply on merge in CI and scan and govern infrastructure code. Let's get started.

**Scene 2**

> On-screen: Remote State on S3

Let's look at Remote State on S3. When state lives on one laptop, only one person can work — and a lost laptop means lost state. A remote backend stores state centrally, encrypted, versioned and locked. Pro tip: Create the state bucket once (with versioning, encryption and public access blocked), usually from a small separate 'bootstrap' configuration. Older setups use a DynamoDB table for locking.

**Scene 3**

> On-screen: Separating Environments

Next: Separating Environments. The table on screen covers Directory per environment, Workspaces, Separate AWS accounts and Terragrunt or HCP Terraform. Be careful: With workspaces, always check terraform workspace show before applying. Applying 'dev' changes to production is a classic mistake.

**Scene 4**

> On-screen: Terraform in CI/CD

Now let's talk about Terraform in CI or CD. The pattern: plan on pull request (post the plan as a PR comment for review), apply on merge to main. Production applies can also require a GitHub Environment approval.

**Scene 5**

> On-screen: Policy & Security Scanning

Moving on to Policy and Security Scanning. The table on screen covers Checkov or Trivy config, TFLint, Infracost and OPA or Sentinel. Did you know: Infracost can comment 'This PR increases monthly cost by $142' on a pull request — powerful when budgets are in naira and every dollar counts.

**Scene 6**

> On-screen: Team Practices

Let's look at Team Practices. Key points to remember. One: All infra changes via PR with a visible plan. Two: CI role has only the permissions Terraform needs. Three: Humans don't have routine write access to production consoles. Four: Pin Terraform, provider and module versions; upgrade deliberately. In the industry: This plan-on-PR, apply-on-merge flow (sometimes via Atlantis, Spacelift or HCP Terraform) is how mature teams manage infrastructure. Being able to set it up is a mid-level DevOps skill.

**Scene 7**

> On-screen: Class Work & Practical · Infra pipeline

In class, you'll do a quick activity: Environment strategy. Then it's your turn with the practical: Infra pipeline. You'll create a bootstrap config for an encrypted, versioned state bucket, migrate your project to the S3 backend and add a GitHub Actions workflow. What you'll submit: bootstrap and backend config, workflow file and PR screenshot with plan.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — Building a Production VPC Environment with Terraform.

Let's recap. Today we covered remote state on S3, separating environments, terraform in CI or CD, policy and security scanning and team practices. Remember: plan on PR, apply on merge, separate accounts for prod and scan IaC before applying. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Building a Production VPC Environment with Terraform. See you there!

### M5-L4 — Building a Production VPC Environment with Terraform

*8 scenes · ~447 words · ~2:59 min*

**Scene 1**

> On-screen: Module 5 · Lesson 4 · Building a Production VPC Environment with Terraform · Network, compute, load balancer and database — all as code

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 5, Lesson 4: Building a Production VPC Environment with Terraform — network, compute, load balancer and database — all as code. By the end of this lesson, you'll be able to design a multi-AZ VPC with public and private subnets, provision a load-balanced application tier, provision a private managed database and apply security, tagging and cost controls in code. Let's get started.

**Scene 2**

> On-screen: The Target Architecture

Next: The Target Architecture. This lesson brings everything together: a classic, production-ready three-tier AWS architecture built entirely with Terraform — the same pattern used by countless Nigerian and global SaaS products.

**Scene 3**

> On-screen: The Network Layer

Now let's talk about The Network Layer. Follow along with the example on screen. Be careful: NAT gateways cost money every hour plus data charges. For learning labs, apply, test and destroy the same day — or use VPC endpoints and a single NAT.

**Scene 4**

> On-screen: Security Groups as Code

Moving on to Security Groups as Code. Follow along with the example on screen. Pro tip: Referencing security groups instead of IP ranges means rules stay correct as instances scale up and down.

**Scene 5**

> On-screen: App Tier & Database

Let's look at App Tier and Database. Follow along with the example on screen. Key points to remember. One: ALB with an HTTPS listener using an ACM certificate; HTTP redirects. Two: Target group with a or health check. Three: App. Four: RDS Postgres in database subnets.

**Scene 6**

> On-screen: Cost, Tags & Teardown

Next: Cost, Tags and Teardown. Use default_tags on the provider so every resource carries Project, Environment and Owner tags. Set an AWS Budget alarm before you start, and run terraform destroy at the end of each lab session. The table on screen covers NAT gateway, ALB, RDS db.t4g.micro single-AZ and ECS Fargate small task. In the industry: Being able to explain this architecture — and why each piece is where it is — is a staple of cloud engineering interviews and the AWS Solutions Architect Associate exam.

**Scene 7**

> On-screen: Class Work & Practical · Build the environment

In class, you'll do a quick activity: Architecture walk-through. Then it's your turn with the practical: Build the environment. You'll set a budget alarm first, write modules for network, app and deploy your containerised app behind the ALB with HTTPS and a Route. What you'll submit: terraform repo with modules, architecture diagram, screenshots, Checkov or Infracost output and destroy confirmation.

**Scene 8**

> On-screen: Recap · Next: Module 6 — Container Orchestration, Load Balancing & Auto-Scaling.

Let's recap. Today we covered target three-tier architecture, network layer, security groups as code, app tier and database and cost, tags and teardown. Remember: reference security groups, not IPs, keep databases private and destroy lab environments. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 6, Container Orchestration, Load Balancing and Auto-Scaling. See you there!

## Module 6: (Advance Tier): Container Orchestration, Load Balancing & Auto-Scaling

### M6-L1 — Kubernetes Fundamentals

*8 scenes · ~421 words · ~2:48 min*

**Scene 1**

> On-screen: Module 6 · Lesson 1 · Kubernetes Fundamentals · Architecture, Pods, Deployments and kubectl

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 6, Lesson 1: Kubernetes Fundamentals — architecture, Pods, Deployments and kubectl. By the end of this lesson, you'll be able to explain why orchestration is needed, describe Kubernetes control plane and node components, create Pods, Deployments and Namespaces with YAML and inspect and debug workloads with kubectl. Let's get started.

**Scene 2**

> On-screen: Why Orchestration?

Now let's talk about Why Orchestration. Compose runs containers on one machine. But what happens when that machine dies, traffic triples on Black Friday, or you need 40 services across 10 servers? Kubernetes (K8s) schedules, heals, scales and connects containers across a cluster. The table on screen covers Self-healing, Declarative desired state, Rolling updates and rollbacks and Service discovery and load balancing. Be careful: Kubernetes adds real complexity. For a small app, ECS, Cloud Run or a Compose VPS may be wiser. Choose K8s when scale, team size or multi-service needs justify it.

**Scene 3**

> On-screen: Cluster Architecture

Moving on to Cluster Architecture. The table on screen covers API server, etcd, Scheduler and Controller manager. Pro tip: On managed services (EKS, GKE, AKS) the cloud runs the control plane for you. You manage worker nodes (or use serverless nodes like Fargate or Autopilot).

**Scene 4**

> On-screen: Pods & Deployments

Let's look at Pods and Deployments. Follow along with the example on screen. The table on screen covers Pod, ReplicaSet, Deployment and Namespace.

**Scene 5**

> On-screen: kubectl Essentials

Next: kubectl Essentials. Follow along with the example on screen. The table on screen covers ImagePullBackOff, CrashLoopBackOff, Pending and OOMKilled.

**Scene 6**

> On-screen: Probes & Resources

Now let's talk about Probes and Resources. The table on screen covers readinessProbe, livenessProbe, startupProbe and requests. In the industry: Kubernetes is used by large Nigerian fintechs, telcos and banks, and by most global SaaS companies. The CKA and CKAD certifications are highly valued by employers and remote recruiters.

**Scene 7**

> On-screen: Class Work & Practical · First cluster

In class, you'll do a quick activity: Debug the Pods. Then it's your turn with the practical: First cluster. You'll create a local cluster with kind, minikube or k3d, deploy your API image as a Deployment with 3 replicas, probes and delete a Pod and watch it be replaced. What you'll submit: manifests in GitHub plus screenshots of self-healing, rollout and rollback.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Services, Ingress, ConfigMaps & Secrets.

Let's recap. Today we covered why orchestration, cluster architecture, pods and Deployments, kubectl essentials and probes and resources. Remember: describe and events first, always set requests and probes and K8s only when it's justified. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Services, Ingress, ConfigMaps and Secrets. See you there!

### M6-L2 — Services, Ingress, ConfigMaps & Secrets

*8 scenes · ~402 words · ~2:41 min*

**Scene 1**

> On-screen: Module 6 · Lesson 2 · Services, Ingress, ConfigMaps & Secrets · Exposing apps and managing configuration in Kubernetes

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 6, Lesson 2: Services, Ingress, ConfigMaps and Secrets — exposing apps and managing configuration in Kubernetes. By the end of this lesson, you'll be able to use Service types to expose Pods, route external HTTP(S) traffic with Ingress and TLS, inject configuration with ConfigMaps and Secrets and persist data with PersistentVolumeClaims. Let's get started.

**Scene 2**

> On-screen: Services

Moving on to Services. Pods come and go with new IPs. A Service gives a stable name and virtual IP, and load-balances across the matching healthy Pods. The table on screen covers ClusterIP, NodePort, LoadBalancer and ExternalName.

**Scene 3**

> On-screen: Ingress & TLS

Let's look at Ingress and TLS. Follow along with the example on screen. Pro tip: cert-manager automatically gets and renews Let's Encrypt certificates for your Ingress — the Kubernetes equivalent of certbot.

**Scene 4**

> On-screen: ConfigMaps & Secrets

Next: ConfigMaps and Secrets. Follow along with the example on screen. Key points to remember. One: External Secrets Operator. Two: Sealed Secrets or SOPS. Three: IRSA or EKS Pod Identity. Be careful: Kubernetes Secrets are only base64-encoded, not encrypted, by default. Enable encryption at rest, restrict access with RBAC, and never commit Secret YAML with real values to Git.

**Scene 5**

> On-screen: Storage

Now let's talk about Storage. The table on screen covers PersistentVolume, PersistentVolumeClaim, StorageClass and StatefulSet. Pro tip: Running databases inside Kubernetes is possible but demanding. Most teams use managed databases (RDS, Cloud SQL) and keep the cluster for stateless services.

**Scene 6**

> On-screen: Access Control & Isolation

Moving on to Access Control and Isolation. The table on screen covers RBAC, ServiceAccount, NetworkPolicy and ResourceQuota or LimitRange. In the industry: Regulated organisations such as banks and payment companies need RBAC, network policies and secret management on their clusters to satisfy audits.

**Scene 7**

> On-screen: Class Work & Practical · Expose your app

In class, you'll do a quick activity: Route the traffic. Then it's your turn with the practical: Expose your app. You'll install ingress-nginx on your local cluster, create Services and an Ingress for your web and API and move configuration into a ConfigMap and credentials into a Secret. What you'll submit: manifests and a README with curl results and an architecture diagram.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Load Balancing & Auto-Scaling.

Let's recap. Today we covered services, ingress and TLS, configMaps and Secrets, storage and access control and isolation. Remember: clusterIP by default, secrets aren't encrypted by default and default-deny network policies. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Load Balancing and Auto-Scaling. See you there!

### M6-L3 — Load Balancing & Auto-Scaling

*8 scenes · ~424 words · ~2:50 min*

**Scene 1**

> On-screen: Module 6 · Lesson 3 · Load Balancing & Auto-Scaling · Handling traffic spikes reliably and economically

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 6, Lesson 3: Load Balancing and Auto-Scaling — handling traffic spikes reliably and economically. By the end of this lesson, you'll be able to compare cloud load balancer types, configure Horizontal Pod Autoscaling, scale cluster nodes with Cluster Autoscaler or Karpenter and load-test and tune scaling behaviour. Let's get started.

**Scene 2**

> On-screen: Load Balancers

Let's look at Load Balancers. A load balancer spreads traffic across healthy instances, removes failed ones and gives one stable entry point. It's the foundation of both high availability and scaling. The table on screen covers Application Load Balancer, Network Load Balancer and Gateway Load Balancer.

**Scene 3**

> On-screen: Scaling Approaches

Next: Scaling Approaches. The table on screen covers Vertical, Horizontal, Horizontal and EC2 Auto Scaling Group. Pro tip: Horizontal scaling only works if your app is stateless — sessions in Redis or JWTs, files in S3, data in the database.

**Scene 4**

> On-screen: Horizontal Pod Autoscaler

Now let's talk about Horizontal Pod Autoscaler. HPA needs the metrics-server and Pod CPU requests set — utilisation is calculated against requests. The scale-down window prevents 'flapping' up and down.

**Scene 5**

> On-screen: Node Scaling & Cost

Moving on to Node Scaling and Cost. Key points to remember. One: Cluster Autoscaler adds nodes when Pods are Pending and removes underused ones. Two: Karpenter. Three: Spot instances cost up to ~70 to 90% less but can be. Four: PodDisruptionBudgets keep a minimum number of replicas during node changes. Did you know: Nigerian e-commerce and betting platforms see huge spikes around paydays, promos and major football matches. Scheduled scaling before known events plus autoscaling for surprises is a common pattern.

**Scene 6**

> On-screen: Load Testing

Let's look at Load Testing. Follow along with the example on screen. In the industry: ' before customers find out. Always test staging, never production without permission, and watch your cloud bill during tests.

**Scene 7**

> On-screen: Class Work & Practical · Autoscale under load

In class, you'll do a quick activity: Scaling plan. Then it's your turn with the practical: Autoscale under load. You'll install metrics-server on your cluster, add CPU requests and an HPA to your API Deployment and run a k6 load test and watch replicas grow with kubectl get. What you'll submit: HPA manifest, k6 script and a scaling report with before or after results.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — EKS, Helm, GitOps & Deployment Strategies.

Let's recap. Today we covered load balancers, scaling approaches, horizontal Pod Autoscaler, node scaling and cost and load testing. Remember: keep apps stateless, set CPU requests for HPA and load-test before big events. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: EKS, Helm, GitOps and Deployment Strategies. See you there!

### M6-L4 — EKS, Helm, GitOps & Deployment Strategies

*8 scenes · ~497 words · ~3:19 min*

**Scene 1**

> On-screen: Module 6 · Lesson 4 · EKS, Helm, GitOps & Deployment Strategies · Running Kubernetes in production on AWS

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 6, Lesson 4: EKS, Helm, GitOps and Deployment Strategies — running Kubernetes in production on AWS. By the end of this lesson, you'll be able to provision a managed EKS cluster, package applications with Helm charts, deploy continuously with GitOps (Argo CD) and apply rolling, blue or green and canary strategies in Kubernetes. Let's get started.

**Scene 2**

> On-screen: Managed Kubernetes

Next: Managed Kubernetes. Running your own control plane is hard. Amazon EKS, Google GKE and Azure AKS run it for you so you can focus on workloads. The table on screen covers EKS plus managed node groups, EKS Auto Mode or Fargate, GKE Autopilot and AKS. Be careful: 10 or hour (~$73 or month) plus nodes, load balancers and NAT. Build, test, screenshot and destroy in one session for labs.

**Scene 3**

> On-screen: Helm Charts

Now let's talk about Helm Charts. Helm is Kubernetes' package manager. A chart templates your manifests; a values file customises them per environment. Install third-party software (ingress-nginx, cert-manager, Prometheus) with one command.

**Scene 4**

> On-screen: GitOps with Argo CD

Moving on to GitOps with Argo CD. With GitOps, a Git repo holds the desired state of the cluster. A controller like Argo CD or Flux continuously syncs the cluster to match Git. Deploying means merging a PR that changes an image tag. Here are the key steps. One: CI builds and pushes shop-api. Two: CI. Three: Reviewer approves and merges. Four: Argo CD detects the change and syncs the cluster. Pro tip: GitOps means CI doesn't need cluster admin credentials — the cluster pulls changes. That's a big security win.

**Scene 5**

> On-screen: Deployment Strategies in Kubernetes

Let's look at Deployment Strategies in Kubernetes. Follow along with the example on screen. The table on screen covers Rolling update, Recreate, Blue or green and Canary. In the industry: Helm, Argo CD and progressive delivery appear frequently in senior DevOps and platform engineering job descriptions. Platform teams build these 'golden paths' so product teams deploy safely.

**Scene 6**

> On-screen: Production Readiness Checklist

Next: Production Readiness Checklist. Key points to remember. One: Cluster and node groups defined in Terraform. Two: Multiple AZs; PodDisruptionBudgets; minReplicas ≥ 2. Three: Probes, requests or limits on every container. Four: Ingress with TLS; network policies; RBAC.

**Scene 7**

> On-screen: Class Work & Practical · Helm + GitOps

In class, you'll do a quick activity: Strategy match. Then it's your turn with the practical: Helm plus GitOps. You'll create a Helm chart for your API with values for staging, install Argo CD on your local cluster and point Argo CD at your GitOps repo and deploy via a PR. What you'll submit: helm chart, GitOps repo, Argo CD screenshots of sync and rollback.

**Scene 8**

> On-screen: Recap · Next: Module 7 — Production Monitoring, Incident Recovery & Cloud DevOps Capstone.

Let's recap. Today we covered managed Kubernetes, helm charts, gitOps with Argo CD, deployment strategies in Kubernetes and production readiness checklist. Remember: destroy EKS labs the same day, deploy by pull request and maxUnavailable: 0 for critical services. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 7, Production Monitoring, Incident Recovery and Cloud DevOps Capstone. See you there!

## Module 7: (Advance Tier): Production Monitoring, Incident Recovery & Cloud DevOps Capstone

### M7-L1 — Observability: Metrics, Logs, Traces & Alerts

*8 scenes · ~463 words · ~3:05 min*

**Scene 1**

> On-screen: Module 7 · Lesson 1 · Observability: Metrics, Logs, Traces & Alerts · Seeing inside production with Prometheus, Grafana and CloudWatch

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 7, Lesson 1: Observability: Metrics, Logs, Traces and Alerts — seeing inside production with Prometheus, Grafana and CloudWatch. By the end of this lesson, you'll be able to explain the three pillars of observability, collect metrics with Prometheus and visualise them in Grafana, centralise logs and use tracing and design actionable alerts. Let's get started.

**Scene 2**

> On-screen: Monitoring vs Observability

Now let's talk about Monitoring versus Observability. You can't fix what you can't see. Monitoring tells you *that* something is wrong; observability helps you work out *why*, even for problems you never predicted. The table on screen covers Metrics, Logs and Traces. Did you know: OpenTelemetry is now the vendor-neutral standard for collecting metrics, logs and traces. Instrument once, send to any backend.

**Scene 3**

> On-screen: What to Measure

Moving on to What to Measure. Key points to remember. One: Business metrics matter too. Two: Track p95 or p99 latency, not just averages. Three: Monitor dependencies.

**Scene 4**

> On-screen: Prometheus & Grafana

Let's look at Prometheus and Grafana. Prometheus scrapes metrics from apps and exporters on a schedule and stores them as time series. Grafana builds dashboards on top. On Kubernetes, the kube-prometheus-stack Helm chart installs both plus Alertmanager.

**Scene 5**

> On-screen: Logs & Traces

Next: Logs and Traces. Follow along with the example on screen. Key points to remember. One: Log in structured JSON with consistent fields. Two: Include a request or trace ID to connect logs across services. Three: Never log passwords, card numbers, BVNs or tokens. Four: Ship logs centrally. Pro tip: On AWS, CloudWatch gives metrics, logs, dashboards and alarms for managed services out of the box — a good starting point before running your own stack.

**Scene 6**

> On-screen: Alerting That Works

Now let's talk about Alerting That Works. Follow along with the example on screen. The table on screen covers Based on user impact, Actionable, with a runbook link, Routed to the on-call engineer and Severity levels. In the industry: Alert fatigue is a real cause of outages — engineers ignore noisy alerts and miss the real one. Mature teams regularly delete or tune alerts that never lead to action.

**Scene 7**

> On-screen: Class Work & Practical · Observe your app

In class, you'll do a quick activity: Dashboard design. Then it's your turn with the practical: Observe your app. You'll install kube-prometheus-stack on your cluster, expose app metrics and build a Grafana dashboard with RED metrics and p95 latency. What you'll submit: dashboard screenshot and JSON, alert rule and evidence of the alert firing.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Incident Response, SLOs & Postmortems.

Let's recap. Today we covered monitoring versus observability, what to measure, prometheus and Grafana, logs and traces and alerting that works. Remember: alert on user impact, use p95 or p99, not averages and never log sensitive data. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Incident Response, SLOs and Postmortems. See you there!

### M7-L2 — Incident Response, SLOs & Postmortems

*8 scenes · ~435 words · ~2:54 min*

**Scene 1**

> On-screen: Module 7 · Lesson 2 · Incident Response, SLOs & Postmortems · Handling outages calmly and learning from them

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 7, Lesson 2: Incident Response, SLOs and Postmortems — handling outages calmly and learning from them. By the end of this lesson, you'll be able to define SLIs, SLOs and error budgets, run an incident with clear roles and communication, restore service quickly with mitigation first and write blameless postmortems. Let's get started.

**Scene 2**

> On-screen: SLIs, SLOs & Error Budgets

Moving on to SLIs, SLOs and Error Budgets. No system is 100% reliable — and chasing 100% is wasteful. Site Reliability Engineering (SRE) sets explicit reliability targets so teams know when to ship features and when to fix stability. The table on screen covers SLI, SLO, SLA and Error budget. Pro tip: If the error budget is used up, pause risky releases and invest in reliability. If there's plenty left, ship faster.

**Scene 3**

> On-screen: Incident Roles & Severity

Let's look at Incident Roles and Severity. The table on screen covers Incident Commander, Operations or Tech lead, Communications lead and Scribe.

**Scene 4**

> On-screen: The Incident Lifecycle

Next: The Incident Lifecycle. Here are the key steps. One: Detect. Two: Declare. Three: Mitigate. Four: Communicate. Be careful: Don't hunt for the root cause while customers are down. If the problem started after a deploy, roll back first and investigate afterwards.

**Scene 5**

> On-screen: Blameless Postmortems

Now let's talk about Blameless Postmortems. Blameless means focusing on systems and processes, not individuals. If one person's mistake caused an outage, the real question is why the system allowed that mistake through. The table on screen covers Summary, Impact, Timeline and Root cause and contributing factors.

**Scene 6**

> On-screen: On-Call & Runbooks

Moving on to On-Call and Runbooks. Key points to remember. One: Fair on-call rotation with handover notes. Two: Paging tool. Three: Runbook for every paging alert. Four: Status page for customers. In the industry: When a bank app or payment gateway goes down in Nigeria, social media notices within minutes. Calm, well-run incident response and honest communication protect customer trust.

**Scene 7**

> On-screen: Class Work & Practical · SLOs and postmortem

In class, you'll do a quick activity: Incident simulation. Then it's your turn with the practical: SLOs and postmortem. You'll define 2 SLIs and SLOs for your capstone app and calculate, write runbooks for your two most important alerts and break your staging app. What you'll submit: SLO document, two runbooks and a postmortem in your repo.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Backup, Disaster Recovery, Security Hardening & Cost Optimisation.

Let's recap. Today we covered SLIs, SLOs and error budgets, incident roles and severity, incident lifecycle, blameless postmortems and on-call and runbooks. Remember: mitigate first, communicate on a schedule and blame systems, not people. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Backup, Disaster Recovery, Security Hardening and Cost Optimisation. See you there!

### M7-L3 — Backup, Disaster Recovery, Security Hardening & Cost Optimisation

*8 scenes · ~502 words · ~3:21 min*

**Scene 1**

> On-screen: Module 7 · Lesson 3 · Backup, Disaster Recovery, Security Hardening & Cost Optimisation · Keeping production safe, recoverable and affordable

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 7, Lesson 3: Backup, Disaster Recovery, Security Hardening and Cost Optimisation — keeping production safe, recoverable and affordable. By the end of this lesson, you'll be able to define RPO and RTO and choose DR strategies, implement and test backups, harden cloud accounts and workloads and apply FinOps practices to reduce cloud cost. Let's get started.

**Scene 2**

> On-screen: RPO, RTO & DR Strategies

Let's look at RPO, RTO and DR Strategies. Disasters happen: a region outage, ransomware, an engineer dropping a production table. Disaster recovery (DR) planning decides how much data you can lose and how fast you must recover. The table on screen covers RPO and RTO.

**Scene 3**

> On-screen: Backups Done Right

Next: Backups Done Right. Key points to remember. One: Follow 3 to 2-1. Two: Enable automated RDS backups with point-in-time recovery. Three: S3 versioning plus lifecycle rules; Object Lock for ransomware protection. Four: Back up Terraform state, Kubernetes manifests. Be careful: Infrastructure-as-Code is part of DR: if your whole environment is in Terraform and Git, you can rebuild in another region far faster than by hand.

**Scene 4**

> On-screen: Security Hardening

Now let's talk about Security Hardening. The table on screen covers Accounts, Detection, Network and Data. Did you know: Nigeria's NDPA 2023 requires appropriate technical and organisational measures to protect personal data, and data breaches must be reported to the NDPC. Good cloud hardening is a legal requirement, not just best practice.

**Scene 5**

> On-screen: FinOps: Cloud Cost Optimisation

Moving on to FinOps: Cloud Cost Optimisation. The table on screen covers Right-size over-provisioned instances, Savings Plans or Reserved Instances for steady workloads, Spot for stateless and batch workloads and Shut down non-prod at night and weekends. Pro tip: With costs billed in dollars and revenue often in naira, exchange-rate swings make cloud cost control a board-level concern for Nigerian companies. Engineers who save money are noticed.

**Scene 6**

> On-screen: Cost Visibility

Let's look at Cost Visibility. Key points to remember. One: Tag every resource. Two: AWS Cost Explorer and Budgets with alerts per team. Three: Kubecost or OpenCost for Kubernetes cost per namespace. Four: Infracost on infrastructure PRs. In the industry: 'We cut our AWS bill by 35% in three months' is one of the strongest lines a DevOps engineer can put on a CV. FinOps is now a dedicated discipline.

**Scene 7**

> On-screen: Class Work & Practical · Recover, harden, save

In class, you'll do a quick activity: DR strategy debate. Then it's your turn with the practical: Recover, harden, save. You'll enable automated backups for your capstone database and perform a point-in-time restore, enable CloudTrail, GuardDuty and a budget alarm on your account and run AWS Trusted Advisor or Security Hub checks and fix three findings. What you'll submit: restore evidence, security findings fixed, cost report and DR plan.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — Capstone: Production-Grade Cloud DevOps Platform.

Let's recap. Today we covered RPO, RTO and DR strategies, backups done right, security hardening, finOps levers and cost visibility. Remember: test restores, enable GuardDuty and CloudTrail and tag everything for cost. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Capstone: Production-Grade Cloud DevOps Platform. See you there!

### M7-L4 — Capstone: Production-Grade Cloud DevOps Platform

*8 scenes · ~411 words · ~2:44 min*

**Scene 1**

> On-screen: Module 7 · Lesson 4 · Capstone: Production-Grade Cloud DevOps Platform · Advance tier capstone — build, ship, observe and recover a real system

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 7, Lesson 4: Capstone: Production-Grade Cloud DevOps Platform — advance tier capstone — build, ship, observe and recover a real system. By the end of this lesson, you'll be able to design and build a complete cloud platform for a real application, combine IaC, containers, CI or CD, orchestration and observability, demonstrate reliability through scaling, failure and recovery tests and present the platform like a professional engineer. Let's get started.

**Scene 2**

> On-screen: Capstone Brief

Next: Capstone Brief. Your capstone brings the whole course together. You'll build a production-grade platform for a realistic Nigerian business application — for example a logistics tracking API, school results portal or e-commerce store — and prove it's secure, automated, observable and recoverable. The table on screen covers Application, Infrastructure, Platform and CI or CD.

**Scene 3**

> On-screen: Reference Architecture

Now let's talk about Reference Architecture. Follow along with the example on screen. Pro tip: Keep cost low: develop on a local kind or k3d cluster, then run the full EKS version for one recorded demo session and destroy it.

**Scene 4**

> On-screen: Milestones

Moving on to Milestones. The table on screen covers 1, 2, 3 and 4. Be careful: Set an AWS budget alarm before starting. Use test keys for any payment provider and fake data only — never real customer information.

**Scene 5**

> On-screen: Reliability Drills

Let's look at Reliability Drills. Here are the key steps. One: Scale test. Two: Pod failure. Three: Bad deploy. Four: Database restore. In the industry: A capstone that shows failure drills and recovery — not just a happy path — stands out sharply. It shows employers you think like an operator.

**Scene 6**

> On-screen: Assessment Rubric

Next: Assessment Rubric. The table on screen covers Architecture and IaC, CI or CD and security, Platform and scaling and Observability and incident readiness.

**Scene 7**

> On-screen: Class Work & Practical · Submit your capstone

In class, you'll do a quick activity: Architecture review board. Then it's your turn with the practical: Submit your capstone. You'll build the platform to meet every requirement in the brief, complete all five reliability drills with screenshots or recordings and record a 10-minute demo. What you'll submit: repo links, demo video, documentation pack and destroy confirmation.

**Scene 8**

> On-screen: Recap · Next: Lesson 5 — Launching Your Cloud & DevOps Career.

Let's recap. Today we covered capstone brief, reference architecture, milestones, reliability drills and assessment rubric. Remember: develop locally, demo on cloud, prove failure recovery and destroy after the demo. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Launching Your Cloud and DevOps Career. See you there!

### M7-L5 — Launching Your Cloud & DevOps Career

*8 scenes · ~479 words · ~3:12 min*

**Scene 1**

> On-screen: Module 7 · Lesson 5 · Launching Your Cloud & DevOps Career · Certifications, portfolio, job search and growth

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Cloud Computing and DevOps Engineering. Welcome to Module 7, Lesson 5: Launching Your Cloud and DevOps Career — certifications, portfolio, job search and growth. By the end of this lesson, you'll be able to map cloud and DevOps career paths and salaries, plan certifications strategically, build a portfolio and CV that get interviews and prepare for technical interviews and land roles locally and remotely. Let's get started.

**Scene 2**

> On-screen: Career Paths

Now let's talk about Career Paths. Cloud and DevOps skills are among the most in-demand in tech — in Nigerian banks, fintechs and telcos, and in remote roles for companies across Europe, North America and Africa. The table on screen covers Cloud Support or Junior Cloud Engineer, DevOps Engineer, Site Reliability Engineer and Platform Engineer. Pro tip: Many people enter DevOps from IT support, system administration, backend development or QA. Your previous experience is an asset — frame it that way.

**Scene 3**

> On-screen: Certifications

Moving on to Certifications. The table on screen covers AWS Certified Cloud Practitioner, AWS Solutions Architect – Associate, HashiCorp Terraform Associate and CKA or CKAD. Be careful: Certifications open doors but don't replace hands-on projects. Employers will ask you to explain what you've actually built.

**Scene 4**

> On-screen: Portfolio & CV

Let's look at Portfolio and CV. Key points to remember. One: GitHub profile with pinned repos. Two: Every repo has a README with diagram, how to run, and results. Three: A short blog or LinkedIn posts explaining what you built and learned. Four: CV bullets with impact. For example: "

**Scene 5**

> On-screen: Interviews

Next: Interviews. The table on screen covers Linux and networking, Hands-on task, System design and Scenario or incident. Pro tip: Practise explaining your capstone out loud in 2 minutes and in 10 minutes. Clear communication is often what separates candidates with similar skills.

**Scene 6**

> On-screen: Finding Work & Growing

Now let's talk about Finding Work and Growing. Key points to remember. One: Local roles. Two: Remote roles. Three: Freelance. Four: Community. In the industry: Many Nigerian DevOps engineers grow from junior local roles to remote positions within 2 to 3 years. Consistent public work — repos, posts, talks — speeds this up.

**Scene 7**

> On-screen: Class Work & Practical · Career launch pack

In class, you'll do a quick activity: Mock interview. Then it's your turn with the practical: Career launch pack. You'll polish your GitHub, rewrite your CV with 5 impact-focused DevOps bullets and update LinkedIn and publish a post about your capstone. What you'll submit: gitHub and LinkedIn links, updated CV, certification plan and application tracker.

**Scene 8**

> On-screen: Recap

Let's recap. Today we covered career paths, certifications, portfolio and CV, interviews and finding work and growing. Remember: projects beat keyword lists, quantify your impact and learn in public. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. And that's the end of the course. Congratulations! Submit your capstone and claim your DGG Academy certificate. I'm proud of the work you've done. See you at the top!
