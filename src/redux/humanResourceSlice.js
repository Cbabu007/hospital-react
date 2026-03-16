import { createSlice } from "@reduxjs/toolkit";

const initialState = {
employees: JSON.parse(localStorage.getItem("employees")) || []
}

const humanResourceSlice = createSlice({

name:"employees",

initialState,

reducers:{

addEmployee:(state,action)=>{
state.employees.push(action.payload)
localStorage.setItem("employees",JSON.stringify(state.employees))
},

deleteEmployee:(state,action)=>{
state.employees = state.employees.filter(e=>e.id!==action.payload)
localStorage.setItem("employees",JSON.stringify(state.employees))
},

updateEmployee:(state,action)=>{
state.employees = state.employees.map((employee)=>
employee.id===action.payload.id ? action.payload : employee
)
localStorage.setItem("employees",JSON.stringify(state.employees))
}

}

})

export const {addEmployee,deleteEmployee,updateEmployee} = humanResourceSlice.actions

export default humanResourceSlice.reducer