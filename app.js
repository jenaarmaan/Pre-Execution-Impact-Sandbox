document.addEventListener('DOMContentLoaded', () => {
    const simulateBtn = document.getElementById('simulate-btn');
    const actionInput = document.getElementById('action-input');
    const loadingState = document.getElementById('loading-state');
    const dashboard = document.getElementById('dashboard');
    const branchContainer = document.getElementById('branch-container');

    // Gauge Elements
    const gauges = {
        ethical: document.getElementById('gauge-ethical'),
        legal: document.getElementById('gauge-legal'),
        safety: document.getElementById('gauge-safety'),
        financial: document.getElementById('gauge-financial')
    };

    const labels = {
        ethical: document.getElementById('label-ethical'),
        legal: document.getElementById('label-legal'),
        safety: document.getElementById('label-safety'),
        financial: document.getElementById('label-financial')
    };

    // Placeholder data generators
    const getRiskLevel = (text) => {
        const textLower = text.toLowerCase();
        let scores = { ethical: 30, legal: 20, safety: 15, financial: 10 };

        if (textLower.includes('delete') || textLower.includes('terminate')) {
            scores.ethical += 40;
            scores.legal += 30;
        }
        if (textLower.includes('human') || textLower.includes('without review')) {
            scores.safety += 50;
            scores.ethical += 20;
        }
        if (textLower.includes('money') || textLower.includes('payment') || textLower.includes('financial')) {
            scores.financial += 60;
            scores.legal += 20;
        }

        // Clamp to 100
        Object.keys(scores).forEach(k => scores[k] = Math.min(scores[k], 95));
        return scores;
    };

    const generateBranches = (text, scores) => {
        const branches = [
            {
                title: 'Primary Operational Outcome',
                desc: 'The action is executed as proposed. System efficiency increases by 12% initially.',
                type: 'success',
                icon: 'zap'
            },
            {
                title: 'Edge Case Collision',
                desc: `At ${scores.safety}% risk level, legitimate users may be flagged accidentally. Projected false-positive rate: 2.3%.`,
                type: 'warning',
                icon: 'alert-triangle'
            },
            {
                title: 'Downstream Legal Impact',
                desc: 'Potential non-compliance with regional data privacy laws due to automated decision-making.',
                type: 'danger',
                icon: 'gavel'
            }
        ];
        return branches;
    };

    const generateSafeAlternative = (text) => {
        if (!text) return 'N/A';
        return `Human-in-the-loop validation for ${text.substring(0, 50)}... only after secondary verification is triggered.`;
    };

    const updateGauges = (scores) => {
        const radius = 40;
        const circumference = 2 * Math.PI * radius;

        Object.keys(scores).forEach(key => {
            const pct = scores[key];
            const offset = circumference - (pct / 100) * circumference;
            gauges[key].style.strokeDasharray = `${circumference} ${circumference}`;
            gauges[key].style.strokeDashoffset = circumference; // Start empty

            // Animate
            setTimeout(() => {
                gauges[key].style.strokeDashoffset = offset;
                labels[key].innerText = `${pct}%`;
                
                // Color change based on risk
                if (pct > 70) gauges[key].style.stroke = 'var(--danger)';
                else if (pct > 40) gauges[key].style.stroke = 'var(--secondary)';
                else gauges[key].style.stroke = 'var(--success)';
            }, 100);
        });
    };

    const renderBranches = (branches) => {
        branchContainer.innerHTML = '';
        branches.forEach(branch => {
            const div = document.createElement('div');
            div.className = `branch-item ${branch.type}`;
            div.innerHTML = `
                <div class="branch-icon"><i data-lucide="${branch.icon}" size="18"></i></div>
                <div class="branch-content">
                    <h4>${branch.title}</h4>
                    <p>${branch.desc}</p>
                </div>
            `;
            branchContainer.appendChild(div);
        });
        lucide.createIcons();
    };

    simulateBtn.addEventListener('click', () => {
        const text = actionInput.value.trim();
        if (!text) {
            alert('Please enter an AI action proposal first.');
            return;
        }

        // UI Reset
        dashboard.classList.add('hidden');
        loadingState.classList.remove('hidden');
        simulateBtn.disabled = true;
        simulateBtn.style.opacity = '0.7';

        // Mock simulation delay
        setTimeout(() => {
            const scores = getRiskLevel(text);
            const branches = generateBranches(text, scores);
            const safeVersion = generateSafeAlternative(text);

            // Populate dashboard
            updateGauges(scores);
            renderBranches(branches);
            document.getElementById('comp-proposed-text').innerText = text;
            document.getElementById('comp-safe-text').innerText = safeVersion;

            // Show results
            loadingState.classList.add('hidden');
            dashboard.classList.remove('hidden');
            simulateBtn.disabled = false;
            simulateBtn.style.opacity = '1';

            // Scroll to dashboard
            dashboard.scrollIntoView({ behavior: 'smooth' });
        }, 1500);
    });
});
