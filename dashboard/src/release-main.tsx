import React from 'react';
import ReactDOM from 'react-dom/client';

import DashboardAdvanced from './DashboardRelease';

import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/instrument-sans';

import './styles/theme.css';
import './styles/dashboard.css';

ReactDOM.createRoot(
    document.getElementById('root')!
).render(
    <React.StrictMode>
        <DashboardAdvanced />
    </React.StrictMode>
);
