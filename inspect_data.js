import fs from 'fs';

function deepInspect() {
    const rawData = fs.readFileSync('data/garmin_data.json', 'utf8');
    const root = JSON.parse(rawData);
    
    const rootObj = root[0];
    console.log("Root keys:", Object.keys(rootObj));
    
    // Check if any key contains 'sleep', 'weight', 'wellness', 'biometrics'
    const wellnessKeys = Object.keys(rootObj).filter(k => 
        k.toLowerCase().includes('sleep') || 
        k.toLowerCase().includes('weight') || 
        k.toLowerCase().includes('wellness') ||
        k.toLowerCase().includes('user') ||
        k.toLowerCase().includes('stress')
    );
    console.log("Potential wellness keys:", wellnessKeys);
    
    wellnessKeys.forEach(k => {
        console.log(`Key: ${k}, Type: ${typeof rootObj[k]}`);
        if (Array.isArray(rootObj[k])) {
            console.log(`Length: ${rootObj[k].length}`);
            if (rootObj[k].length > 0) {
                console.log(`Sample from ${k}:`, JSON.stringify(rootObj[k][0], null, 2).substring(0, 300));
            }
        }
    });
}

deepInspect();
