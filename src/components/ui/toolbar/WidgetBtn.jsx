// import React from 'react';
// import PropTypes from "prop-types"
import ButtonSimple from '@buttons/ButtonSimple'
import  './widgetBtn.scss';

const WidgetBtn = ({icon, label}) => {

    return (
        <ButtonSimple label={label} classes={["widgetBtn"]}>
            <div className="widgetBtn__icon">{icon}</div>
        </ButtonSimple>
    );
};

// Toolbar.propTypes = {

// };

export default WidgetBtn;
