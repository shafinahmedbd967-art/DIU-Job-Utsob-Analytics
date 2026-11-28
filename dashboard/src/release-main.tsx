import React from 'react';
import ReactDOM from 'react-dom/client';

import DashboardAdvanced from './DashboardRelease';

import './styles/theme.css';
import './styles/global.css';
import './styles/dashboard.css';
import './styles/advanced.css';
import './styles/premium.css';

ReactDOM.createRoot(
    document.getElementById('root')!
).render(
    <React.StrictMode>
        <DashboardAdvanced />
    </React.StrictMode>
);
