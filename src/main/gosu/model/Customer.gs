package model

uses java.lang.IllegalArgumentException

class Customer {

  var _customerName : String as readonly CustomerName
  var _customerAge : int as readonly CustomerAge

  construct(customerName : String, customerAge : int) {
    if (customerName == null or customerName.trim().Empty) {
      throw new IllegalArgumentException("Customer name cannot be blank.")
    }

    if (customerAge < 18 or customerAge > 100) {
      throw new IllegalArgumentException("Age must be between 18 and 100.")
    }

    _customerName = customerName
    _customerAge = customerAge
  }

  internal property get Adult() : boolean {
    return _customerAge >= 18
  }

  override function toString() : String {
    return "Customer{customerName='${_customerName}', customerAge=${_customerAge}}"
  }
}
