// import React from 'react';
// import PropTypes from "prop-types"
import ButtonSimple from '@buttons/ButtonSimple'
import  './toolbarBtn.scss';

const ToolbarBtn = ({icon, label}) => {

    return (
        <ButtonSimple label={label} classes={["toolbarBtn"]}>
            <div className="toolbarBtn__icon">{icon}</div>
        </ButtonSimple>
    );
};

// Toolbar.propTypes = {

// };

export default ToolbarBtn;
