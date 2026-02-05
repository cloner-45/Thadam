const fs = require('fs');
const path = require('path');

const serverDir = 'g:\\Thadam\\server';
const targetString = "config.MONGO_URI";
const replacementString = "config.MONGO_URI";

fs.readdirSync(serverDir).forEach(filename => {
    if (filename.endsWith('.js')) {
        const filePath = path.join(serverDir, filename);
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            if (content.includes(targetString)) {
                const newContent = content.split(targetString).join(replacementString);
                fs.writeFileSync(filePath, newContent, 'utf8');
                console.log(`Updated ${filename}`);
            }
        } catch (err) {
            console.error(`Error processing ${filename}: ${err.message}`);
        }
    }
});
