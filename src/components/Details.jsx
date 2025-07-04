import React, { useEffect, useState } from 'react';

const Details = () => {
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const data = localStorage.getItem("submittedData");
    if (data) {
      setUserData(JSON.parse(data));
    }
  }, []);

  if (!userData) return <p>No data submitted</p>;

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">Submitted Details</h2>
      <table className="table table-bordered">
        <tbody>
          <tr>
            <th>Name</th>
            <td>{userData.name}</td>
          </tr>
          <tr>
            <th>Age</th>
            <td>{userData.age}</td>
          </tr>
          <tr>
            <th>Date of Birth</th>
            <td>{userData.dob}</td>
          </tr>
          <tr>
            <th>Address</th>
            <td>{userData.address}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default Details;
