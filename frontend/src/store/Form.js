import React, { useState } from 'react';

const Form = () => {
    const [FormValues,setFormValues]=useState(
        {name:"",contry:"MA",accepetCondition:false}
    )
    const handelChange=(e)=>{
        const id=e.currentTarget.id 
        let value=e.currentTarget.value
        if(e.currentTarget.type ==='checkbox'){
            value = e.currentTarget.checked
        }
        setFormValues({...FormValues,...{[id]:value}})
    }
    return (
        <div>
            <form>
  <div className="form-group">
    <label htmlFor="exampleFormControlInput1">Name</label>
    <input type="text" className="form-control" id="name" onChange={handelChange} />
  </div>
  <div className="form-group">
    <label htmlFor="contry">Country</label>
    <select className="form-control" id="contry" onChange={handelChange}>
      <option value='MA'>Maroc</option>
      <option value='DZ'>Algerie</option>
      <option value='TN'>Tunisie</option>
    </select>
  </div>
  <div className="form-group">
    <input type='checkbox' id='accepetCondition' onChange={handelChange}/>
  </div>
   
</form>
    <pre>{FormValues.name}</pre>
        </div>
    );
}

export default Form;
