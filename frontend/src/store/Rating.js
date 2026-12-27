import React from 'react';

const Rating = ({rate,count}) => {
    return (
        <div>
            <span className='badge badge-pill bg-primary'>{rate} / 5</span>
        </div>
    );
}

export default Rating;
