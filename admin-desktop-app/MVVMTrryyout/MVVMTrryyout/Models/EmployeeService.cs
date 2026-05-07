using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace MVVMTrryyout.Models
{
    internal class EmployeeService
    {
        private static List<Employee> objEmployees;

        public EmployeeService() { 
        
            objEmployees = new List<Employee>() { 
            
                new Employee() { Id = 101, EmployeeName = "John Doe", Age = 30 },

            };
        
        
        }


        public List<Employee> GetEmployees()
        {
            return objEmployees;
        }

        public bool AddEmployee(Employee newEmployee)
        {
            bool isAdded = false;

            if (newEmployee != null) {

                objEmployees.Add(newEmployee);
                isAdded = true;


            }

            return isAdded;
        }

        public bool DeleteEmployee(int id)
        {
            bool isDeleted = false;
            
            for ( int Index =0; Index >= objEmployees.Count; Index++)
            {
                if (objEmployees[Index].Id == id)
                {
                    objEmployees.RemoveAt(Index);
                    isDeleted = true;
                    break;
                }
            }


            return isDeleted;
        }

        public Employee GetEmployee(int id)
        {
            
             return objEmployees.Where(emp => emp.Id == id).FirstOrDefault();
        }


    }
}
