// Set to true only after provisioning the two private course hubs.
const organization = "veles-lms";
const hubsReady = true;
const courses = {
  alg: {
    name:"Algorithms", slug:"algorithms", title:"Binary search",
    intro:"Find a number in a sorted list by halving the search space at each step.",
    task:"Write a function that returns the index of a target, or −1 if it is absent. For duplicates, return any matching index.",
    tests:"Add your solution and tests for an empty list, a missing value and duplicates."
  },
  db: {
    name:"Databases", slug:"databases", title:"Joining tables",
    intro:"Combine two tables to see how many orders each customer placed.",
    task:"Given customers(id, name) and orders(id, customer_id), write a SQL query returning each customer ID, name and order count. Include customers with zero orders.",
    tests:"Add your query and test data for zero orders, multiple orders and customers sharing a name."
  }
};
