import fs from 'fs';

function analyzeGarminData() {
    try {
        const rawData = fs.readFileSync('data/garmin_data.json', 'utf8');
        const root = JSON.parse(rawData);
        
        console.log("Is root array?", Array.isArray(root));
        console.log("Root length:", root.length);
        
        const first = root[0];
        console.log("First element keys:", Object.keys(first));
        
        if (first.summarizedActivitiesExport) {
            console.log("Found summarizedActivitiesExport in first element.");
            const list = first.summarizedActivitiesExport;
            console.log("List length:", list.length);
            console.log("Sample:", JSON.stringify(list[0], null, 2).substring(0, 500));
        }
    } catch (e) {
        console.error("Error:", e);
    }
}

analyzeGarminData();
