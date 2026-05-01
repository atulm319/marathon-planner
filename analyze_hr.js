import fs from 'fs';

function analyzeHR() {
    const rawData = fs.readFileSync('data/garmin_data.json', 'utf8');
    const root = JSON.parse(rawData);
    const activities = root[0].summarizedActivitiesExport.filter(a => a.activityType === 'running');
    
    // Last 30 runs
    const recent = activities.sort((a, b) => b.startTimeLocal - a.startTimeLocal).slice(0, 30);
    
    const hrStats = recent.map(a => ({
        name: a.name,
        date: new Date(a.startTimeLocal).toLocaleDateString(),
        avgHr: a.avgHr,
        maxHr: a.maxHr,
        zones: [
            a.hrTimeInZone_1 || 0,
            a.hrTimeInZone_2 || 0,
            a.hrTimeInZone_3 || 0,
            a.hrTimeInZone_4 || 0,
            a.hrTimeInZone_5 || 0
        ].map(t => t / 1000) // Convert ms to seconds
    }));
    
    console.log(JSON.stringify(hrStats, null, 2));
}

analyzeHR();
