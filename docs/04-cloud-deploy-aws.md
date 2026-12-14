# Sim 4: Cloud Deploy (AWS EC2 & S3)

Switch to **Sim 4: Cloud Deploy (AWS EC2 & S3)** in the top-right System Menu.

## Workflow
1. Open **Firefox** and visit `https://console.aws.amazon.com`.
2. Click **Launch EC2 Instance** to provision an Ubuntu 24.04 server with a Public IPv4.
3. Connect via SSH in Terminal:
   ```bash
   ssh ubuntu@<public-ip>
   ```
4. Run `aws ec2 describe-instances` or `aws s3 ls` in Terminal.
