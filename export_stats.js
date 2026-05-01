import fs from 'fs';

function analyzeGarminData() {
    try {
        const files = ['data/garmin_0.json', 'data/garmin_1.json', 'data/garmin_2.json'];
        let allActivities = [];

        files.forEach(file => {
            if (fs.existsSync(file)) {
                const rawData = fs.readFileSync(file, 'utf8');
                const root = JSON.parse(rawData);
                if (root[0] && root[0].summarizedActivitiesExport) {
                    allActivities = allActivities.concat(root[0].summarizedActivitiesExport);
                }
            }
        });

        if (allActivities.length === 0) return;

        allActivities.sort((a, b) => b.startTimeLocal - a.startTimeLocal);
        const runningActivities = allActivities.filter(a => a.activityType.includes('running'));
        const latestTimestamp = runningActivities[0].startTimeLocal;
        const ninetyDaysAgo = latestTimestamp - (90 * 24 * 60 * 60 * 1000);
        const recentRuns = runningActivities.filter(a => a.startTimeLocal > ninetyDaysAgo);

        const kmToMiles = 0.621371;
        const totalDistanceKm = recentRuns.reduce((sum, a) => sum + (a.distance || 0), 0) / 100000; 
        const totalDurationHrs = recentRuns.reduce((sum, a) => sum + (a.duration || 0), 0) / (1000 * 3600);
        const totalDistanceMiles = totalDistanceKm * kmToMiles;

        // HR Distribution (Recent)
        const totalZones = [0,0,0,0,0];
        recentRuns.forEach(a => {
            totalZones[0] += (a.hrTimeInZone_1 || 0);
            totalZones[1] += (a.hrTimeInZone_2 || 0);
            totalZones[2] += (a.hrTimeInZone_3 || 0);
            totalZones[3] += (a.hrTimeInZone_4 || 0);
            totalZones[4] += (a.hrTimeInZone_5 || 0);
        });
        const totalHrTime = totalZones.reduce((a,b) => a+b, 0);
        const hrDistribution = totalZones.map(z => parseFloat(((z / totalHrTime) * 100).toFixed(1)));

        // YEARLY TREND
        const yearlyStats = {};
        runningActivities.forEach(a => {
            const year = new Date(a.startTimeLocal).getFullYear();
            if (!yearlyStats[year]) yearlyStats[year] = { dist: 0, dur: 0, hrZ: [0,0,0,0,0] };
            yearlyStats[year].dist += (a.distance || 0) / 100000;
            yearlyStats[year].dur += (a.duration || 0);
            yearlyStats[year].hrZ[2] += (a.hrTimeInZone_3 || 0);
            yearlyStats[year].hrZ[0] += (a.hrTimeInZone_1 || 0) + (a.hrTimeInZone_2 || 0) + (a.hrTimeInZone_3 || 0) + (a.hrTimeInZone_4 || 0) + (a.hrTimeInZone_5 || 0);
        });
        const historyTrend = Object.keys(yearlyStats).sort().map(year => {
            const s = yearlyStats[year];
            return {
                year,
                avgPace: parseFloat(((s.dur/60000)/(s.dist*kmToMiles)).toFixed(2)),
                z3Percent: parseFloat(((s.hrZ[2]/s.hrZ[0])*100).toFixed(1))
            };
        });

        // STREAK
        const allDates = new Set(allActivities.map(a => new Date(a.startTimeLocal).toISOString().split('T')[0]));
        let streak = 0;
        let curr = new Date(latestTimestamp);
        while (allDates.has(curr.toISOString().split('T')[0])) { streak++; curr.setDate(curr.getDate() - 1); }

        // PERSONAL RECORDS
        let prs = [];
        try {
            const prPath = 'C:/Users/atulm/OneDrive/Marathon/Garmin Data/DI_CONNECT/DI-Connect-Fitness/atulm319_personalRecord.json';
            const prData = JSON.parse(fs.readFileSync(prPath, 'utf8'))[0].personalRecords;
            
            const formatTime = (s) => {
                const h = Math.floor(s / 3600);
                const m = Math.floor((s % 3600) / 60);
                const sec = Math.floor(s % 60);
                return h > 0 ? `${h}:${m.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}` : `${m}:${sec.toString().padStart(2,'0')}`;
            };

            const targetPrs = ["Best 5km Run", "Best 10km Run", "Best Half Marathon", "Best Full Marathon", "Farthest Run", "Farthest Cycle", "Longest Pool Swim", "Max Avg Power (20 min)"];
            
            prs = prData.filter(p => p.current && targetPrs.includes(p.personalRecordType)).map(p => {
                let displayValue = p.value;
                if (p.personalRecordType.includes('Run') || p.personalRecordType.includes('Marathon')) {
                    if (p.personalRecordType === 'Farthest Run') displayValue = (p.value / 1609.34).toFixed(2) + " mi";
                    else displayValue = formatTime(p.value);
                } else if (p.personalRecordType.includes('Cycle')) {
                    displayValue = (p.value / 1609.34).toFixed(1) + " mi";
                } else if (p.personalRecordType.includes('Swim')) {
                    displayValue = p.value.toFixed(0) + " m";
                } else if (p.personalRecordType.includes('Power')) {
                    displayValue = p.value.toFixed(0) + " W";
                }
                return { type: p.personalRecordType, value: displayValue, date: p.createdDate };
            });
        } catch(e) { console.log("PR parsing error:", e.message); }

        const result = {
            streak,
            totalDistanceMiles: parseFloat(totalDistanceMiles.toFixed(2)),
            avgWeeklyMileageMiles: parseFloat((totalDistanceMiles / (90 / 7)).toFixed(2)),
            avgPaceMinMile: parseFloat((totalDurationHrs / totalDistanceMiles * 60).toFixed(2)),
            hrDistribution,
            historyTrend,
            personalRecords: prs,
            weight: { current: 204, target: 175 },
            recentRuns: recentRuns.slice(0, 10).map(r => ({
                date: new Date(r.startTimeLocal).toISOString(),
                distance: parseFloat(((r.distance || 0) / 100000 * kmToMiles).toFixed(2)),
                pace: parseFloat(((r.duration / 60000) / (r.distance / 100000 * kmToMiles)).toFixed(2))
            }))
        };

        fs.writeFileSync('web/public/user_stats.json', JSON.stringify(result, null, 2));
        console.log("Success! PRs and History updated.");
    } catch (e) { console.error("Error:", e); }
}

analyzeGarminData();
