import { createSlice } from '@reduxjs/toolkit'

export const storeSlice = createSlice({
  name: 'store',
  initialState: {
    value: "",
    filters: {
        global: "", 
        name: "",
        module: "", 
        rank: "", 
        type: "",
        session_required: "", 
        refs: "", 
        description: "", 
    },
    selectedRows: [],
    isDirty: false
  },
  reducers: { 
    clearValue: state => { 
        state.value = ""
    },
    updateValue: (state, action) => { 
        state.value = action.payload
    },
    updateFilters: (state, action) => { 
        state.filters[action.payload.name] = action.payload.value  
    },
    resetFilters: (state) => { 
        state.filters = {
            global: "", 
            name: "",
            module: "", 
            rank: "", 
            type: "",
            session_required: "", 
            refs: "", 
            description: "", 
            };
        state.selectedRows = [];
        state.value = "";
        state.isDirty = false; 
    },
    updateSelectedRows: (state, action) => { 
        state.selectedRows = action.payload
    }
  }
})

// Action creators are generated for each case reducer function
export const { clearValue, updateValue, updateFilters, updateSelectedRows, resetFilters } = storeSlice.actions

export default storeSlice.reducer

export const storeReducer = storeSlice.reducer