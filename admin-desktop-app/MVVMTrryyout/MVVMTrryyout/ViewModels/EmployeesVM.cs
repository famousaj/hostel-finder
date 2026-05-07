using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using MVVMTrryyout.Models;
using System.ComponentModel;
namespace MVVMTrryyout.ViewModels
{

    public class EmployeesVM : INotifyPropertyChanged
    {

        #region InotifyPropertyChanged Implementation
        public event PropertyChangedEventHandler? PropertyChanged;

        
        private void OnPropertyChanged(string propertyName)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(propertyName));
        }

        #endregion
        EmployeeService objEmployeeService;


        #region Constructor 
        public EmployeesVM()
        {
           objEmployeeService = new EmployeeService();
            LoadEmployees();
            CurrentEmployee = new Employee();
        }

        #endregion
        private List<Employee> employeesList;

        #region Display Data in the View
        public List<Employee> EmployeesList 
        {
            get { return employeesList; }
            set { employeesList = value; OnPropertyChanged("EmployeesList"); }
        }

        private void LoadEmployees()
        {
            EmployeesList = objEmployeeService.GetEmployees();
        }

        #endregion



        #region Add Employee

        private Employee currentEmployee;

        public Employee CurrentEmployee
        {
            get { return currentEmployee; }
            set { currentEmployee = value; OnPropertyChanged("CurrentEmployee"); }
        }

        #endregion
    }
}
