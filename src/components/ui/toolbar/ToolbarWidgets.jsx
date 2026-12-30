// import React from 'react';
// import PropTypes from "prop-types"
import WidgetBtn from './WidgetBtn'
import IconMobileGear from '../../icons/IconMobileGear';
import IconLightMode from '../../icons/IconLightMode';
import IconDarkMode from '../../icons/IconDarkMode';
import IconColors from '@icons/IconColors';
import  './toolbarWidgets.scss';

const ToolbarWidgets = () => {

    return (
        <div className="toolbar-widgets">
            <div className="toolbar-widgets__inner">
             
               
                <WidgetBtn icon={<IconLightMode />} label="Light Mode"/>
                <WidgetBtn icon={<IconDarkMode />} label="Dark Mode"/>
                <WidgetBtn icon={<IconColors />} label="Color"/>
                <WidgetBtn icon={<IconMobileGear />} label="Edit widgets"/>
            </div>
        </div>
    );
};

// Toolbar.propTypes = {

// };

export default ToolbarWidgets;
