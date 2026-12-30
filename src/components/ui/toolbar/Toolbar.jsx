// import React from 'react';
// import PropTypes from "prop-types"
import ToolbarBtn from './ToolbarBtn'
import IconTools from '@icons/IconTools';
import IconRewards from '@icons/IconRewards';
import IconMilitaryTech from '@icons/IconMilitaryTech';
import IconCounters from '@icons/IconCounters';
import IconDashboardCustomise from '@icons/IconDashboardCustomise';
import  './toolbar.scss';

const Toolbar = () => {

    return (
        <div className="toolbar">
            <div className="toolbar__inner">
                <ToolbarBtn icon={<IconTools />} label="Tools"/>                
                <ToolbarBtn icon={<IconRewards />} label="Wins"/>
                <ToolbarBtn icon={<IconMilitaryTech />} label="SOS"/>
                <ToolbarBtn icon={<IconCounters />} label="Days"/>
                <ToolbarBtn icon={<IconDashboardCustomise />} label="Custom"/>
            </div>
        </div>
    );
};

// Toolbar.propTypes = {

// };

export default Toolbar;
