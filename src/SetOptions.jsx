import React, { useState, useEffect, useRef } from "react";
import { Card } from "primereact/card";

import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Dropdown } from "primereact/dropdown";
import { Toast } from 'primereact/toast';

import { Link, useSearchParams } from "react-router-dom";

import AddedOptions from "./AddedOptions";

import "./style.css";
import "primereact/resources/themes/lara-light-indigo/theme.css";

import AxiosInstance from "./services/AxiosInstance";
import { v4 as uuidv4 } from 'uuid';


function SetOptions({ setLoading, handleSaveSettings, setVisible }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedAttacks, setSelectedAttacks] = useState([])

  // const handleRemoveAttackItem = (attackItem) => {
  //   setSelectedAttacks(selectedAttacks.filter((item) => item.attack_id != attackItem.attack_id));
  // };

  useEffect(() => {

    let attackIds = searchParams.getAll("attackIds");

    setVisible(true);

    // use axios to post to /attacks/ to get full info 
    AxiosInstance.post("/attacks", attackIds)
      .then((response) => {
        setSelectedAttacks(response.data)
      })
      .catch((error) => {
        console.log("URL", "/attacks")
        console.log("error", error)
      })
      .finally(() => {
        setVisible(false);
        setLoading(false)
      })
  }, [])


  const validateForm = (attack_id = 0) => {
    let tempArr = [...selectedAttacks];

    for (let i = 0; i < tempArr.length; i++) {
      if (attack_id == tempArr[i].attack_id || attack_id == 0) {
        for (let j = 0; j < tempArr[i].module_options.length; j++) {
          let module_heading = tempArr[i].module_options[j];

          for (let k = 0; k < module_heading.module_options.length; k++) {
            let module_option = module_heading.module_options[k];

            if (module_option.option_required == "yes" && module_option.option_value == "") {
              let msg = module_option.option_name + " is a required field.";
              if (attack_id == 0) msg = tempArr[i].name + " " + msg;
              alert(msg);
              return false;
            }
          }
        }
        if (tempArr[i].payload_default != undefined && tempArr[i].payload_default != "") {
          for (let j = 0; j < tempArr[i].payload_options.length; j++) {
            let payload_heading = tempArr[i].payload_options[j];

            if (payload_heading.payload_name == tempArr[i].payload_default) {
              for (let k = 0; k < payload_heading.payload_options.length; k++) {
                let module_option = payload_heading.payload_options[k];

                if (module_option.option_required == "yes" && module_option.option_value == "") {
                  let msg = module_option.option_name + " is a required field.";
                  if (attack_id == 0) msg = tempArr[i].name + " " + msg;
                  alert(msg);
                  return false;
                }
              }
            }
          }
        }
        if (tempArr[i].extras)
          for (let j = 0; j < tempArr[i].extras.length; j++) {
            if (tempArr[i].extras[j].name == "") {
              alert("All extra variables must have names");
              break;
            }
            if (tempArr[i].extras[j].value == "") {
              alert("Extra variable " + tempArr[i].extras[j].name + " must have a value");
              break;
            }
          }
      }
    }
    return true;
  };

  const getRCInfo = (item) => {
    let option_names = [];
    let msg = "use " + item.module + "\n";
    for (let i = 0; i < item.module_options.length; i++) {
      let heading = item.module_options[i];
      for (let j = 0; j < heading.module_options.length; j++) {
        let option = heading.module_options[j];
        if (option.option_value != "" && !option_names.includes(option.option_name)) msg = msg + "set " + option.option_name + " " + option.option_value + "\n";
        option_names.push(option.option_name);
      }
    }
    item.target = item.target || document.getElementById(item.attack_id + "_select")?.value;
    if (item.target != "" && item.target != undefined) msg += "set TARGET " + (item.target || document.getElementById(item.attack_id + "_select").value) + "\n";

    if (item.payload_default != undefined && item.payload_default != "") {
      msg += "set PAYLOAD " + item.payload_default + "\n";

      for (let i = 0; i < item.payload_options.length; i++) {
        let heading = item.payload_options[i];
        if (heading.payload_name == item.payload_default) {
          for (let j = 0; j < heading.payload_options.length; j++) {
            let option = heading.payload_options[j];
            if (option.option_value != "" && !option_names.includes(option.option_name)) msg = msg + "set " + option.option_name + " " + option.option_value + "\n";
            option_names.push(option.option_name);
          }
        }
      }
    }

    item.extras = item.extras || [];
    for (let i = 0; i < item.extras.length; i++) {
      if (item.extras[i].name != "" && item.extras[i].value != "") msg += "set " + item.extras[i].name + " " + item.extras[i].value + "\n";
    }
    return msg + (item.check || "exploit") + "\n";
  };

  const handleViewAsRC = (item) => {
    if (validateForm(item.attack_id)) {
      let textarea2 = document.getElementById(item.attack_id + "_message_textarea");
      textarea2.value = getRCInfo(item);
    }
  };

  const handleSaveSettingsInput = (item) => {
    if (validateForm(item.attack_id)) {
      let itemNew = JSON.parse(JSON.stringify(item));
      let now = new Date();
      itemNew.timestamp = now.toLocaleDateString() + " " + now.toLocaleTimeString();
      itemNew.rcinfo = getRCInfo(itemNew);
      handleSaveSettings(itemNew);
      alert("Saved to local storage");
    }
  };

  const handleInputOnChange = (event, item, opt) => {
    let tempArr = [...selectedAttacks];

    for (let i = 0; i < tempArr.length; i++) {
      if (tempArr[i].attack_id == item.attack_id) {
        for (let j = 0; j < tempArr[i].module_options.length; j++) {
          for (let k = 0; k < tempArr[i].module_options[j].module_options.length; k++) {
            if (tempArr[i].module_options[j].module_options[k].option_name == opt.option_name) {
              tempArr[i].module_options[j].module_options[k].option_value = event.target.value;
            }
          }
        }

        for (let j = 0; j < item.payload_options.length; j++) {
          if (item.payload_options[j].payload_name == item.payload_default) {
            for (let k = 0; k < item.payload_options[j].payload_options.length; k++) {
              if (item.payload_options[j].payload_options[k].option_name == opt.option_name) item.payload_options[j].payload_options[k].option_value = event.target.value;
            }
          }
        }
      }
    }
    setSelectedAttacks(tempArr);
  };

  const handleInputOnChangePayload = (event, item, opt) => {
    let tempArr = [...selectedAttacks];

    for (let i = 0; i < tempArr.length; i++) {
      if (tempArr[i].attack_id == item.attack_id) {
        for (let j = 0; j < item.payload_options.length; j++) {
          if (item.payload_options[j].payload_name == item.payload_default) {
            for (let k = 0; k < item.payload_options[j].payload_options.length; k++) {
              if (item.payload_options[j].payload_options[k].option_name == opt.option_name) item.payload_options[j].payload_options[k].option_value = event.target.value;
            }
          }
        }

        for (let j = 0; j < tempArr[i].module_options.length; j++) {
          for (let k = 0; k < tempArr[i].module_options[j].module_options.length; k++) {
            if (tempArr[i].module_options[j].module_options[k].option_name == opt.option_name) {
              tempArr[i].module_options[j].module_options[k].option_value = event.target.value;
            }
          }
        }

        tempArr[i]["payload"] = event.target.value;
      }
    }
    setSelectedAttacks(tempArr);
  };

  const handleTargetDropdownChage = (event, item) => {
    let tempArr = [...selectedAttacks];
    console.log("item", item)
    console.log("event", event.target)

    for (let i = 0; i < tempArr.length; i++) {
      if (tempArr[i].attack_id == item.attack_id) {
        tempArr[i]["target"] = event.target.value;
      }
    }
    setSelectedAttacks(tempArr);
  };

  const handlePayloadDropdownChage = (event, item) => {
    let tempArr = [...selectedAttacks];

    for (let i = 0; i < tempArr.length; i++) {
      if (tempArr[i].attack_id == item.attack_id) {
        tempArr[i]["payload_default"] = event.target.value;
      }
    }
    setSelectedAttacks(tempArr);
  };

  const handleSaveToComputer = (item) => {
    let filename = "metasploit_" + item.name.replace(/[^a-zA-Z0-9-]/g, "_").toLowerCase() + ".txt";

    if (validateForm(item.attack_id)) {
      const jsonString = getRCInfo(item);
      const blob = new Blob([jsonString], { type: 'application/text' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const attackCardTitle = (idk) => {
    let linkTo = "/app?attackId=" + idk.attack_id;
    return (
      <>
        <span style={{ textDecoration: "none" }}>
          <h4><Link to={linkTo} target="_blank" rel="noopener noreferrer" title={linkTo}>
            <b>{idk.name}</b>
          </Link>
          </h4>
        </span>
      </>
    );
  };

  const attackCardSubtitle = (idk) => {
    return (
      <>
        <span><h5><b>
          {idk.module}
        </b>
        </h5>
        </span>
      </>
    );
  };

  const getAnchorName = (attackItem) => {
    return attackItem.module.replace(/\//g, "-").toLowerCase()
    //.replace(/[^a-zA-Z0-9]/g,"")
  }

  const toast = useRef(null);

  return (
    <>

      <Toast ref={toast} />

      <div id="topofpage" className="container" style={{ width: "900px" }}>
        {selectedAttacks.map((item) => (

          <form autoComplete="on">
            <div id={getAnchorName(item)} className="row" style={{ marginTop: "2em" }}>
              <Card title={attackCardTitle(item)} subTitle={attackCardSubtitle(item)} style={{ width: "880px" }}>
                <div className="container">
                  <p>{item.description}</p>

                  {item.module_options
                    .sort((a, b) => a.order_by > b.order_by)
                    .filter((obj) => !obj.module_title.includes("Payload"))
                    .map((opt_head) => (
                      <div className="card" style={{ width: "810px", fontSize: "1rem", }}>
                        <span style={{ fontWeight: "bold" }}><p>{opt_head.module_title}</p></span>
                        {opt_head.module_options
                          .sort((a, b) => a.order_by > b.order_by)
                          .map((opt) => (
                            <div className="row" style={{ marginTop: "0.5em", marginLeft: "10px" }} title={opt.option_description}>
                              <div className="col-md-4">{opt.option_required == "yes" ? <b>{opt.option_name}</b> : opt.option_name}</div>
                              <div className="col-md-6">
                                <InputText value={opt.option_value}
                                  className={opt.option_required == "yes" ? "borderbox" : ""}
                                  onChange={(event) => handleInputOnChange(event, item, opt)}
                                  required={opt.option_required == "yes"}
                                  name={opt.option_name}
                                  aria-label={opt.option_name}
                                />
                              </div>
                            </div>
                          ))}
                      </div>
                    ))}
                  {item.target_options.length > 0 && (
                    <div className="card" style={{ width: "810px", fontSize: "1rem", }}>
                      <div className="row"><p><b>Target Options:</b></p></div>
                      <div className="row" style={{ marginTop: "0.5em", marginLeft: "10px" }}>
                        <div className="col-sm-4" style={{ marginTop: "0.5em" }}>TARGET</div>
                        <div className="col-sm-6">

                          <Dropdown
                            value={parseInt(item.target)}
                            onChange={(e) => handleTargetDropdownChage(e, item)}
                            options={item.target_options}
                            optionLabel="name"
                            optionValue="id"
                            placeholder="Select a Target"
                            className="w-full md:w-14rem"
                            filter
                            showClear
                          />

                        </div>
                      </div>
                    </div>
                  )}

                  {item.payload_options.length > 0 && (
                    <div className="card" style={{ width: "810px", fontSize: "1rem" }}>
                      <>
                        <div className="row"><p><b>Payload Options:</b></p></div>
                        <div className="row" style={{ marginLeft: "10px" }}>
                          <div className="col-sm-4" style={{ marginTop: "0.5em" }}>PAYLOAD</div>
                          <div className="col-sm-6">
                            <Dropdown
                              value={item.payload_default}
                              onChange={(e) => handlePayloadDropdownChage(e, item)}
                              options={item.payload_options}
                              optionLabel="payload_name"
                              optionValue="payload_name"
                              placeholder="Select a Payload"
                              className="w-full md:w-14rem"
                              filter
                              showClear
                              id={item.attack_id + "_select_payloads"}
                            />
                          </div>
                        </div>
                        <br />
                        {item.payload_options
                          .filter((obj) => obj.payload_name == item.payload_default)
                          ?.map((payload_header) => (

                            <>
                              {payload_header.payload_options.map((popt) => (
                                <div className="row" style={{ marginTop: "0.5em", marginLeft: "10px" }} title={popt.option_description}>
                                  <div className="col-md-4">{popt.option_required == "yes" ? <b>{popt.option_name}</b> : popt.option_name}</div>
                                  <div className="col-md-6">
                                    <InputText
                                      value={popt.option_value}
                                      className={popt.option_required == "yes" ? "borderbox" : ""}
                                      onChange={(event) => handleInputOnChangePayload(event, item, popt)}
                                      required={popt.option_required == "yes"}
                                      name={popt.option_name}
                                      aria-label={popt.option_name}
                                    />
                                  </div>
                                </div>
                              ))}
                            </>
                          ))}
                      </>
                    </div>
                  )}

                  <div className="card" style={{ width: "810px" }}>
                    <AddedOptions selectedAttacks={selectedAttacks} setSelectedAttacks={setSelectedAttacks} attack_id={item.attack_id}></AddedOptions>
                  </div>
                </div>

                <br />
                <div style={{ display: "flex", justifyContent: "center" }}>

                  <div style={{ height: "10px" }}></div>
                  <div
                    key={item.module + "_savetocomputer_button"}
                    className="buttonhover col-sm-4"
                    style={{ margin: "10px", border: "2px solid lightgrey", borderRadius: "10px", padding: "3px", textAlign: "center", width: "165px", cursor: "pointer", backgroundColor: "white" }}
                    onClick={() => handleSaveToComputer(item)}
                  >
                    <b>save to computer</b>
                  </div>

                  <div style={{ height: "10px" }}></div>
                  <div
                    key={item.module + "_savesettings_button"}
                    className="buttonhover col-sm-4"
                    style={{ margin: "10px", border: "2px solid lightgrey", borderRadius: "10px", padding: "3px", textAlign: "center", width: "165px", cursor: "pointer", backgroundColor: "white" }}
                    onClick={() => handleSaveSettingsInput(item)}
                  >
                    <b>save in local storage</b>
                  </div>

                  <div style={{ height: "10px" }}></div>
                  <div
                    key={item.module + "_rc_button"}
                    className="buttonhover col-sm-4"
                    style={{ margin: "10px", border: "2px solid lightgrey", borderRadius: "10px", padding: "3px", textAlign: "center", width: "165px", cursor: "pointer", backgroundColor: "white" }}
                    onClick={() => handleViewAsRC(item)}
                  >
                    <b>view as config below</b>
                  </div>



                </div>
                <br />
                <InputTextarea id={item.attack_id + "_message_textarea"} variant="filled" rows={10} cols={95} value={item.rcinfo}></InputTextarea>
              </Card>
            </div>
          </form>
        ))}
      </div>
    </>
  );
}

export default SetOptions;
