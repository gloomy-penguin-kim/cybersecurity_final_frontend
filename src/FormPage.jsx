import React, { useState, useEffect } from 'react';  
 
import SetOptions from './SetOptions'; 

import 'primereact/resources/themes/saga-blue/theme.css';
import 'primereact/resources/primereact.min.css';
 
import 'bootstrap/dist/css/bootstrap.css';

import SavedSessions from './SaveSettings';

import { v4 as uuidv4 } from 'uuid'; 
 
 
   
function FormPage({ setVisible }) {   

  const [loading, setLoading] = useState(true); 

  const [savedSettingsItems, setSavedSettingsItems] = useState([]); 

  useEffect(() => {    
      let objs = []; 
      if (localStorage.getItem("savedSettings") != "")
        objs = JSON.parse(localStorage.getItem("savedSettings")) 
        setSavedSettingsItems(objs || [])  
        if (!Array.isArray(objs)) {
          localStorage.setItem("savedSettings", JSON.stringify(savedSettingsItems)) 
        } 
  }, []);
 

  const handleSaveSettings = (item) => {  
    if (savedSettingsItems.length > 100) setSavedSettingsItems(savedSettingsItems[100]);
    item.uuid = uuidv4(); 
    let tempArr = [...savedSettingsItems];
    tempArr.unshift(item) 
    setSavedSettingsItems(tempArr); 
    localStorage.setItem("savedSettings", JSON.stringify(tempArr));
  }
 

  const handleRemoveSaveSettings = (uuid) => {   
    let tempArr = savedSettingsItems.filter((obj) => obj.uuid !== uuid);  
    setSavedSettingsItems(tempArr); 
    localStorage.setItem("savedSettings", JSON.stringify(tempArr));
  }
  

 

  return (
    <>
  
        <div className="container" style={{display:"flex"}}>

          <div style={{marginRight: "20px"}}>

            <SetOptions 
                  setLoading={setLoading}
                  handleSaveSettings={handleSaveSettings} 
                  setVisible={setVisible}
              />
          </div>
          <div>
            {!loading && 
            <SavedSessions 
              savedSettingsItems={savedSettingsItems}
              handleRemoveSaveSettings={handleRemoveSaveSettings} 
                />
            }
          </div> 

        </div> 


    </>
  )
}

export default FormPage
