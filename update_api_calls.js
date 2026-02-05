const fs = require('fs');
const path = require('path');

const rootDir = "g:\\Thadam\\client\\src";
const targetString = "http://localhost:5000";
const replacement = "";
const ignoredFiles = ["config.js"];

function walkDir(dir) {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
            walkDir(filePath);
        } else {
            if (ignoredFiles.includes(file)) return;

            let content = fs.readFileSync(filePath, 'utf8');
            if (content.includes(targetString)) {
                content = content.split(targetString).join(replacement);
                fs.writeFileSync(filePath, content, 'utf8');
                console.log(`Updated: ${filePath}`);
            }
        }
    });
}

walkDir(rootDir);
