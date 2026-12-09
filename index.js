// const { createRemoteJWKSet, jwtVerify } = require("jose");
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || process.env.BASE_URL_PORT || 4000;
require("mongodb");

app.use(cors());
app.use(express.json());

let josePromise;
const getJose = () => {
  if (!josePromise) {
    josePromise = (async () => {
      const { createRemoteJWKSet, jwtVerify } = await import("jose");
      const JWKS = createRemoteJWKSet(
        new URL(`${process.env.AUTH_URL}/api/auth/jwks`)
      );
      return { JWKS, jwtVerify };
    })().catch((err) => {
      josePromise = null;
      throw err;
    });
  }
  return josePromise;
};



// mongoDB connection- 

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const client = new MongoClient(process.env.MONGODB_CONNECTION_STRING , {
    serverApi:{
        version:ServerApiVersion.v1,
        strict:true,
        deprecationErrors:true,
    }
});


// const JWKS = createRemoteJWKSet(
//       new URL(`${process.env.AUTH_URL}/api/auth/jwks`)
//     );

const verifyToken = async (req, res, next) => {
  try {


    // await
        const { JWKS, jwtVerify } = await getJose();

    const authorizationHeader = req?.headers.authorization;

    if (!authorizationHeader) {
      return res.status(401).json({ message: "Authorization header is missing" });
    }
    const token = authorizationHeader.split(" ")[1];  
    if (!token){
      return res.status(401).json({ message: "Token is missing" });
    }

    // Add token verification logic here
    // For example, you might use a library like jsonwebtoken to verify the token

// 
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: process.env.AUTH_URL, // Should match your JWT issuer, which is the BASE_URL
      audience: process.env.AUTH_URL, // Should match your JWT audience, which is the BASE_URL by default
    })

    req.user = payload;
    next();
    
  } catch (error) {
    console.error("Token verification error:", error.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

let collection;
let connectPromise;

app.use(async (req, res, next) => {
  try {
    if (!collection) {
      connectPromise = connectPromise || client.connect();
      await connectPromise;
      collection = client.db("mediQueue").collection("tutors");
    }
    next();
  } catch (err) {
    connectPromise = null;
    console.error("MongoDB connection error:", err);
    res.status(500).json({ message: "Database connection failed" });
  }
});

// all routes


// 1. home route
app.get('/', (req, res) => {
  res.send('Hello World!');
});

// 2. tutors route
// don't need anymore as we have  14.searchedTutors route for searching tutors
app.get('/tutors', async (req, res) => {
  const cursor =  collection.find();
  const result = await cursor.toArray();
  console.log(result);
  res.send(result);
});

// 3. tutorsTopThree route for home page - implementation done
app.get('/tutorsTopThree', async (req, res) => {
  const cursor =  collection.find().limit(6);
  const result = await cursor.toArray();
  console.log(result);
  res.send(result);
});

// /tutorDetails/:id
//  from frontend -->        const res = await fetch(
// 4. `${process.env.SERVER_URL}/tutors/${id}`, - implementation done
app.get('/tutorDetails/:id', verifyToken, async (req, res) => {
  const id = req.params.id;
  const query = { _id: new ObjectId(id) };
  const result = await collection.findOne(query);
  console.log(result , "tutorDetails in backend * ");
  res.send(result);
});

// 5. /addTutors - implementation done
app.post('/addTutors', verifyToken, async (req, res) => {
  try {
    const newTutor = req.body;

  
    const email = newTutor.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    // Check whether tutor already exists
    const existingTutor = await collection.findOne(
      { email },
      { collation: { locale: "en", strength: 2 } }
    );

    if (existingTutor) {
      return res.status(409).json({
        message: "Tutor already exists",
      });
    }

    // Insert new tutor
    const result = await collection.insertOne({
      ...newTutor,
      email,
    });

    return res.status(201).json({
      message: "Tutor added successfully",
      insertedId: result.insertedId,
    });

  } catch (error) {
    console.error("Add tutor error:", error);

    return res.status(500).json({
      message: "Failed to add tutor. Try again.",
    });
  }
});


// 6. myTutors - implementation done
// in frontend -->  const myTutors = fetch(`${process.env.SERVER_URL}/myTutors?addedBy=${session?.user?.email}`)
app.get('/myTutors', verifyToken, async (req, res) => {
  const addedBy = req.query.addedBy;
  const cursor = collection.find({ addedBy: addedBy });
  const result = await cursor.toArray();
  console.log(result);
  res.send(result);
});


// for /bookSession
// export const sessionBookingAction = async (tutorId , studentId) => {

//     const res = await fetch(`${process.env.SERVER_URL}/bookSession`, {
//         method: "PATCH",
//         headers: {
//             "Content-Type": "application/json",
//         },
//         body: JSON.stringify(
//             { tutorId : tutorId  ,
//              studentId : studentId 
//             }),
//     });

//     if (!res.ok) {
//         throw new Error("Failed to book session");
//     } 
// }
    // });


 // 7. /bookSession  - implementation done
app.patch("/bookSession", verifyToken, async (req, res) => {
  const { tutorId, studentId } = req.body;
  const email = studentId?.trim().toLowerCase();

  if (!ObjectId.isValid(tutorId) || !email) {
    return res.status(400).json({ message: "Invalid data" });
  }

  // Check tutor starting date
  const tutor = await collection.findOne(
    { _id: new ObjectId(tutorId) },
    { projection: { startDate: 1 } }
  );

  if (!tutor) {
    return res.status(404).json({ message: "Tutor not found" });
  }

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
  }).format(new Date());

  if (today < tutor.startDate) {
    return res.status(409).json({
      code: "BOOKING_NOT_AVAILABLE_YET",
      message: "Booking is not available yet for this tutor",
    });
  }

  // Existing booking logic
  const result = await collection.updateOne(
    {
      _id: new ObjectId(tutorId),
      slot: { $gt: 0 },
      slotContainer: { $ne: email },
    },
    {
      $inc: { slot: -1 },
      $addToSet: { slotContainer: email },
    }
  );

  if (!result.modifiedCount) {
    return res.status(409).json({ message: "Booking failed" });
  }

  const updatedTutor = await collection.findOne({
    _id: new ObjectId(tutorId),
  });

  res.status(200).json({
    message: "Booking successful",
    tutor: updatedTutor,
  });
});

//  8. / cancelSession - implementation done
app.post("/cancelSession", verifyToken, async (req, res) => {
  const { tutorId, studentId } = req.body;
  const email = studentId?.trim().toLowerCase();

  if (!ObjectId.isValid(tutorId) || !email) {
    return res.status(400).json({ message: "Invalid data" });
  }

  const result = await collection.updateOne(
    {
      _id: new ObjectId(tutorId),
      slotContainer: email,
    },
    {
      $inc: { slot: 1 },
      $pull: { slotContainer: email },
    }
  );

  if (!result.modifiedCount) {
    return res.status(409).json({ message: "Cancellation failed" });
  }
  // also you can send the updated tutor / item  data back to the client if needed


  // get the updated tutor's info 
      const updatedTutor = await collection.findOne({
    _id: new ObjectId(tutorId),
  });

  res.status(200).json({ message: "Session cancelled successfully" , tutor: updatedTutor });
});





// 9. booking info - implementation done

// const bookingInfo = await fetch(`http://localhost:4000/bookingInfo/${tutorId}/${studentId}`);
app.get('/bookingInfo/:tutorId/:studentId', verifyToken, async (req, res) => {
  const { tutorId, studentId } = req.params;
  const email = studentId?.trim().toLowerCase();

  if (!ObjectId.isValid(tutorId) || !email) {
    return res.status(400).json({ message: "Invalid data" });
  }

  const tutor = await collection.findOne({
    _id: new ObjectId(tutorId),
    slotContainer: email,
  });

  res.status(200).json({ isBooked: !!tutor , tutorSlots: tutor?.slot || "" });
}

)









// 10. my booked sessions - implementation done

app.get('/myBookedSessions', verifyToken, async (req, res) => {
    const studentEmail = req.query.student;

        const email = studentEmail.trim().toLowerCase();

        const result = await collection
      .find(
        { slotContainer: email },
        { projection: { password: 0 } }
      )
      .toArray();

    return res.status(200).json(result);
}
)



// deleting a booked session from myBookedSessions page




// "use server"
// const deleteMyBookedSession = async (tutorId) => {
//     // ger session / user data from better-auth
//     const session = await auth.api.getSession({
//         headers: await headers()
//       });
//           console.log(session,session?.user?.email, "session data in sever action for my tutors page");
        
//           const myTutors = fetch(`${process.env.SERVER_URL}/deleteMyBookedSession?tutorId=${tutorId}&studentId=${session?.user?.email}`, {
//             method: 'DELETE',
//           })
//           .then(res => res.json())
//           .then(data => {
//             console.log(data, "cancelled booked sessions data KKll");
//             return data;
//           });
// }


// 11. delete booked session - implementation done
app.delete('/deleteMyBookedSession', verifyToken, async (req, res) => {
  const { tutorId, studentId } = req.query;
  const email = studentId?.trim().toLowerCase();

  if (!ObjectId.isValid(tutorId) || !email) {
    return res.status(400).json({ message: "Invalid data" });
  }

  const result = await collection.updateOne(
    {
      _id: new ObjectId(tutorId),
      slotContainer: email,
    },
    {
      $inc: { slot: 1 },
      $pull: { slotContainer: email },
    }
  );

  if (!result.modifiedCount) {
    return res.status(409).json({ message: "Cancellation failed" });
  }

  // get the updated tutor's info 
      const updatedTutor = await collection.findOne({
    _id: new ObjectId(tutorId),
  });

  res.status(200).json({ message: "Session cancelled successfully" , tutor: updatedTutor });
});



// /updateTutor/:tutorId

// export const updateTutorAction = (tutorId, tutorData) => async () => {
//   try {
//     const response = await fetch(`${process.env.SERVER_URL}/tutorUpdate/${tutorId}`, {
//       method: 'PUT',
//       headers: {
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify(tutorData)
//     });

//     if (!response.ok) {
//       throw new Error('Failed to update tutor');
//     }

//     return await response.json();
//   } catch (error) {
//     return { error: error.message };
//   }
// };



// 12. update tutor - implementation done
app.put('/tutorUpdate/:tutorId', verifyToken, async (req, res) => {
  const { tutorId } = req.params;
  const updatedData = req.body;

  if (!ObjectId.isValid(tutorId)) {
    return res.status(400).json({ message: "Invalid tutor ID" });
  }

  try {
    const result = await collection.updateOne(
      { _id: new ObjectId(tutorId) },
      { $set: updatedData }
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({ message: "Tutor not found or no changes made" });
    }

    const updatedTutor = await collection.findOne({ _id: new ObjectId(tutorId) });

    res.status(200).json({ message: "Tutor updated successfully", tutor: updatedTutor });
  } catch (error) {
    console.error("Update tutor error:", error);
    res.status(500).json({ message: "Failed to update tutor. Try again." });
  }
});






// export const deleteTutorAction = async (tutorId) => {
//   try {
//     const response = await fetch(`${process.env.SERVER_URL}/tutorDelete/${tutorId}`, {
//       method: 'DELETE',
//     });

//     if (!response.ok) {
//       throw new Error('Failed to delete tutor');
//     }

//     return await response.json();
//   } catch (error) {
//     return { error: error.message };
//   }
// };



// 13. delete tutor - implementation done
app.delete('/tutorDelete/:tutorId', verifyToken, async (req, res) => {
  const { tutorId } = req.params;

  if (!ObjectId.isValid(tutorId)) {
    return res.status(400).json({ message: "Invalid tutor ID" });
  }

  try {
    const result = await collection.deleteOne({ _id: new ObjectId(tutorId) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Tutor not found" });
    }

    res.status(200).json({ message: "Tutor deleted successfully" });
  } catch (error) {
    console.error("Delete tutor error:", error);
    res.status(500).json({ message: "Failed to delete tutor. Try again." });
  }
});











  // const searchHandler = async (e) => {
  //   e.preventDefault();
  //   const formData = new FormData(e.target);
  //   console.log(formData , "form data in tutors page");
  //   const searchCriteria = {
  //     searchInput: formData.get('searchInput'),
  //     startDate: formData.get('startDate'),
  //     endDate: formData.get('endDate'),
  //   };

  //   const tutors = await searchedTutorsData(searchCriteria);
  //   console.log(searchCriteria , tutors, "search criteria in tutors page");
  //   setTutorsData(tutors);
  // }


// export const searchedTutorsData = async (searchCriteria) => {
//   try {
//     const response = await fetch(`${process.env.SERVER_URL}/tutorSearch`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify(searchCriteria)
//     });

//     if (!response.ok) {
//       throw new Error('Failed to fetch tutors');
//     }

//     return await response.json();
//   } catch (error) {
//     return { error: error.message };
//   }
// };


// 14. search tutors 

app.post("/tutorSearch", async (req, res) => {

  try {

    const {
      searchInput = "",
      startDate = "",
      endDate = ""
    } = req.body ?? {};

    // Validate incoming data
    if (
      typeof searchInput !== "string" ||
      typeof startDate !== "string" ||
      typeof endDate !== "string"
    ) {
      return res.status(400).json({
        message: "Invalid search criteria"
      });
    }

    // Validate date range
    if (startDate && endDate && startDate > endDate) {
      return res.status(400).json({
        message: "End date must be after or equal to start date"
      });
    }

    const conditions = [];

    // 1. Search by text
    const searchTerm = searchInput.trim();

    if (searchTerm) {

      // Escape special regex characters
      const safeSearchTerm = searchTerm.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      conditions.push({
        $or: [
          { name: { $regex: safeSearchTerm, $options: "i" } },
          { subject: { $regex: safeSearchTerm, $options: "i" } },
          { location: { $regex: safeSearchTerm, $options: "i" } },
          {
            institutionAndExperience: {
              $regex: safeSearchTerm,
              $options: "i"
            }
          }
        ]
      });

    }

    // 2. Date filtering
    const dateCondition = {};

    if (startDate) {
      dateCondition.endDate = {
        $gte: startDate
      };
    }

    if (endDate) {
      dateCondition.startDate = {
        $lte: endDate
      };
    }

    if (Object.keys(dateCondition).length > 0) {
      conditions.push(dateCondition);
    }

    // 3. Build final MongoDB query
    const query = conditions.length > 0
      ? { $and: conditions }
      : {};

    console.log("Tutor search query:", query);

    // 4. Fetch matching tutors
    const result = await collection
      .find(query)
      .toArray();

    return res.status(200).json(result);

  } catch (error) {

    console.error("Search tutors error:", error);

    return res.status(500).json({
      message: "Failed to search tutors. Try again."
    });

  }

});








// if (require.main === module) {
  //   app.listen(port, () => console.log(`Listening on ${port}`)); // local only
  // }
  
  
  // console.log("You successfully connected to MongoDB!");
  // app.listen(port, () => {
  //   console.log(`Example app listening on port ${port}`);
    
    
  //   return client;
  // });
  
  
  
if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}

module.exports = app; // Vercel uses this














// app.get('/', (req, res) => {
  //   res.send('Hello World!');
  // });
  
  // Respond to a POST request on the root route (/), the application’s home page:
  
  // JavaScript
  // TypeScript
  // app.post('/', (req, res) => {
    //   res.send('Got a POST request');
// });

// Respond to a PUT request to the /user route:

// JavaScript
// TypeScript
// app.put('/user', (req, res) => {
//   res.send('Got a PUT request at /user');
// });

// Respond to a DELETE request to the /user route:

// JavaScript
// TypeScript
// app.delete('/user', (req, res) => {
//   res.send('Got a DELETE request at /user');
// });