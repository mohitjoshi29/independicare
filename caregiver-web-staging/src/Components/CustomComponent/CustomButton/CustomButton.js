import React from 'react';
import { Button } from 'react-bootstrap';

function CustomButton({ type, value, onClick, className }){
    return(
        <Button  as="input" type={type} value={value} onClick={onClick} className={className} />
    )
}
export default CustomButton;