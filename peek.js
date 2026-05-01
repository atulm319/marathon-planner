import fs from 'fs';

const fd = fs.openSync('data/garmin_data.json', 'r');
const buffer = Buffer.alloc(1000);
fs.readSync(fd, buffer, 0, 1000, 0);
console.log(buffer.toString('utf8'));
fs.closeSync(fd);
