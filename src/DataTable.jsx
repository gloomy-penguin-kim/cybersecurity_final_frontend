import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom' 
import { FilterMatchMode, FilterService } from 'primereact/api';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputText } from 'primereact/inputtext'; 
import { MultiSelect } from 'primereact/multiselect'; 
 
import 'primereact/resources/themes/saga-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'bootstrap/dist/css/bootstrap.css'; 
 
import { useSelector, useDispatch } from 'react-redux'
import { updateValue, updateFilters, updateSelectedRows, resetFilters } from './storeSlice';

// The rule argument should be a string in the format "custom_[field]".
FilterService.register('custom_activity', (value, filters) => {
  const [from, to] = filters ?? [null, null];
  if (from === null && to === null) return true;
  if (from !== null && to === null) return from <= value;
  if (from === null && to !== null) return value <= to;
  return from <= value && value <= to;
});

function DataTableGrid ({ attacks }) {
  const searchValue = useSelector(state => state.store.value)
  const filtersValues = useSelector(state => state.store.filters)
  const selectedRowsValues = useSelector(state => state.store.selectedRows)
  const dispatch = useDispatch()

  const [rowClick, setRowClick] = useState(true); 

  const navigate = useNavigate(); 

  const [filters, setFilters] = useState({
      global: { value: filtersValues.global, matchMode: FilterMatchMode.CONTAINS },
      name: { value: filtersValues.name, matchMode: FilterMatchMode.CONTAINS },
      module: { value: filtersValues.module, matchMode: FilterMatchMode.CONTAINS },  
      rank: { value: filtersValues.rank, matchMode: FilterMatchMode.IN }, 
      type: { value: filtersValues.type, matchMode: FilterMatchMode.IN }, 
      session_required: { value: filtersValues.session_required, matchMode: FilterMatchMode.IN },  
      refs: { value: filtersValues.refs, matchMode: FilterMatchMode.CONTAINS },
      description: { value: filtersValues.description, matchMode: FilterMatchMode.CONTAINS }, 
  }); 

  const [globalFilterValue, setGlobalFilterValue] = useState(searchValue); 

  const [ranks]  = useState(['Excellent','Great','Good','Normal','Average','Manual'])
  const [checks] = useState(['yes','no'])
  const [types]  = useState(['exploits','auxiliary','post']) 

  const [filtersValues_name, setFiltersValues_name] = useState(filtersValues.name); 
  const [filtersValues_module, setFiltersValues_module] = useState(filtersValues.module); 


  const onGlobalFilterChange = (e) => {
    const value = e.target.value;
    let _filters = { ...filters };
    // @ts-ignore
    _filters['global'].value = value;
    setFilters(_filters);
    setGlobalFilterValue(value);
    dispatch(updateValue(value)); 
  }; 

  useEffect(() => {
    onGlobalFilterChange({target: { value: searchValue}});
    setFilters({
      global: { value: filtersValues.global, matchMode: FilterMatchMode.CONTAINS },
      name: { value: filtersValues.name, matchMode: FilterMatchMode.CONTAINS },
      module: { value: filtersValues.module, matchMode: FilterMatchMode.CONTAINS },  
      rank: { value: filtersValues.rank, matchMode: FilterMatchMode.IN }, 
      type: { value: filtersValues.type, matchMode: FilterMatchMode.IN }, 
      session_required:{ value: filtersValues.session_required, matchMode: FilterMatchMode.IN },  
      refs: { value: filtersValues.refs, matchMode: FilterMatchMode.CONTAINS },
      description: { value: filtersValues.description, matchMode: FilterMatchMode.CONTAINS }, 
      })
    setFiltersValues_name(filtersValues.name)
    setFiltersValues_module(filtersValues.module)
  },[])

  const handleAttackSelection2 = () => {  
    if (selectedRowsValues.length > 0) {
      let ids = []
      for (let i = 0; i < selectedRowsValues.length; i++) { 
        ids.push("attackIds=" + selectedRowsValues[i].attack_id)
      }
      navigate({
        pathname: '/app',
        search: '?' + ids.join("&"),
      });  
    } 
  }

  const handleClearSelection = () => {
      onGlobalFilterChange({target: { value: ""}});
      setFilters({
        global: { value: "", matchMode: FilterMatchMode.CONTAINS },
        name: { value: "", matchMode: FilterMatchMode.CONTAINS },
        module: { value: "", matchMode: FilterMatchMode.CONTAINS },  
        rank: { value: "", matchMode: FilterMatchMode.IN }, 
        type: { value: "", matchMode: FilterMatchMode.IN }, 
        session_required:{ value: "", matchMode: FilterMatchMode.IN },  
        refs: { value: "", matchMode: FilterMatchMode.CONTAINS },
        description: { value: "", matchMode: FilterMatchMode.CONTAINS }, 
    }) 
    dispatch(resetFilters()) 
    setFiltersValues_name("")
    setFiltersValues_module("") 
    dispatch(updateSelectedRows([]))
  }

  const renderHeader = () => {
    return (
        <div className="row">
            <div className="col-sm"> 
                <InputText
                    value={globalFilterValue}
                    onChange={onGlobalFilterChange}
                    placeholder="Keyword Search"
                />  
            </div>
            <div className="col-sm" style={{textAlign:"right"}}>   
                <button type="submit" 
                  className="btn btn-primary" 
                  onClick={handleClearSelection} 
                  >Reset Table
                </button> 
                <div style={{width:"10px", display:"inline-block"}}></div>
                <button type="submit" 
                  className="btn btn-primary" 
                  onClick={handleAttackSelection2}
                  disabled={!selectedRowsValues || selectedRowsValues.length == 0}>View Module Options
                </button> 
            </div>
      </div>
    );
  }; 


  const lockTemplate = (rowData) => {   
        let linkTo = "/app?attackId="+rowData.attack_id
        // target="_blank" rel="noopener noreferrer"
        return <Link to={linkTo} >{rowData.name}</Link>
};

  const nameRowFilterTemplate = (
    options
  ) => {
    return (
      <InputText 
        value={filtersValues_name}
        onChange={(e) => {
            options.filterApplyCallback(e.target.value) 
            setFiltersValues_name(e.target.value); 
            dispatch(updateFilters({name: "name", value: e.target.value}))
          }
        } 
        placeholder="Search by Name"
        className="p-column-filter" 
      />
    );
  };

  const moduleRowFilterTemplate = (
    options
  ) => {
    return (
      <InputText 
        value={filtersValues_module}
        onChange={(e) => {
            options.filterApplyCallback(e.target.value) 
            setFiltersValues_module(e.target.value); 
            dispatch(updateFilters({name: "module", value: e.target.value}))
          }
        } 
        placeholder="Search by Module"
        className="p-column-filter" 
      />
    );
  };

  const rankRowFilterTemplate = (
    options
  ) => {
    return ( 
      <MultiSelect
        value={options.value}
        options={ranks}
        onChange={(e) => {
            options.filterApplyCallback(e.value) 
            dispatch(updateFilters({name: "rank", value: e.value}))
          }
        } 
        placeholder="Select One"
        className="p-column-filter"
        showClear
        style={{ minWidth: '12rem' }}
      />
    );
  };

  const typeRowFilterTemplate = (
    options
  ) => {
    return (
      <MultiSelect
        value={options.value}
        options={types}
        onChange={(e) => {
            options.filterApplyCallback(e.value)
            dispatch(updateFilters({name: "type", value: e.value}))
          }
        } 
        placeholder="Select One"
        className="p-column-filter"
        showClear
        style={{ minWidth: '12rem' }}
      />
    );
  };
  const checkRowFilterTemplate = (
    options
  ) => {
    return (
      <MultiSelect
        value={options.value}
        options={checks}
        onChange={(e) => {
            options.filterApplyCallback(e.value)
            dispatch(updateFilters({name: "session_required", value: e.value}))
          }
        } 
        placeholder="Select One"
        className="p-column-filter"
        showClear
        style={{ minWidth: '12rem' }}
      />
    );
  };
 
  const header = renderHeader();

  return (
    <div className="card">
      <DataTable
        value={attacks}
        paginator
        rows={15}
        dataKey="attack_id"
        filters={filters}
        filterDisplay="row" 
        globalFilterFields={[
          'name',
          'module',  
          'session_required',
          'rank',
          'type',
          'date',
          'refs',
          'description'
        ]}
        header={header}
        emptyMessage="No data found."
        selectionMode={rowClick ? null : 'checkbox'} 
        selection={selectedRowsValues} 
        onSelectionChange={(e) => { 
            dispatch(updateSelectedRows(e.value))
          }
        } 
        tableStyle={{ minWidth: '125rem' }}
        size="small"  
        stripedRows
      >
        <Column
          field="name"
          header="Name"
          sortable
          filter
          body={lockTemplate}
          filterPlaceholder="Search by name"
          style={{ minWidth: '35rem' }}
          filterElement={nameRowFilterTemplate}
        />
        <Column
          field="module"
          header="Module"
          sortable
          filter
          filterPlaceholder="Search by module"
          style={{ minWidth: '30rem' }}
          filterElement={moduleRowFilterTemplate}
        />
        <Column
          field="rank"
          header="Rank"
          showFilterMenu={false}
          filterMenuStyle={{ width: '14rem' }}
          style={{ minWidth: '12rem' }} 
          filter
          filterElement={rankRowFilterTemplate}
        />
        <Column
          field="type"
          header="Type"
          showFilterMenu={false}
          filterMenuStyle={{ width: '14rem' }}
          style={{ minWidth: '12rem' }} 
          filter
          filterElement={typeRowFilterTemplate}
        />
        <Column
          field="session_required"
          header="Session Required"
          showFilterMenu={false}
          filterMenuStyle={{ width: '14rem' }}
          style={{ minWidth: '12rem' }} 
          filter
          filterElement={checkRowFilterTemplate}
        />
        <Column
          field="description"
          header="Description"
          showFilterMenu={false} 
          style={{ display: "none" }}  
        />
        <Column
          field="refs"
          header="References"
          showFilterMenu={false} 
          style={{ display: "none" }}  
        />
        <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column>
      </DataTable>
    </div>
  );
}

export default DataTableGrid