#!/bin/bash
# Run on Ubuntu EC2 from inside the project folder: sudo bash setup.sh
set -e
apt-get update
apt-get install -y curl
curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
apt-get install -y nodejs

mkdir -p /opt/docready
cp -r server.js package.json public /opt/docready/
cd /opt/docready && npm install --omit=dev

# systemd keeps the app running, also after a reboot
cat > /etc/systemd/system/docready.service <<UNIT
[Unit]
Description=DocReady
After=network.target

[Service]
WorkingDirectory=/opt/docready
ExecStart=/usr/bin/node server.js
Environment=PORT=80
Environment=DB_FILE=/var/lib/docready/docready.db
User=www-data
StateDirectory=docready
AmbientCapabilities=CAP_NET_BIND_SERVICE
Restart=always

[Install]
WantedBy=multi-user.target
UNIT

systemctl daemon-reload
systemctl enable docready
systemctl restart docready
sleep 2
systemctl is-active docready && echo "Done. Open http://YOUR_PUBLIC_IP"
