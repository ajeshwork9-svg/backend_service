import LoginHistory from "../models/LoginHistory.js";
import axios from "axios";

export const getLoginHistoryController = async(req, res)=>{
    let {search,  page=1, limit=10} = req.query;
    
    page= Math.max(1, parseInt(page) || 1);
    limit= Math.max(1, parseInt(limit) || 10);
    const skip = (page-1)*limit;
    let query={};

    if(search && search.trim()){
        const searchTerm = search.trim();
        const escapedSearchTerm = searchTerm.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );
        query.$or=[
            {country: {$regex : escapedSearchTerm, $options : "i"}},
            {city: {$regex : escapedSearchTerm, $options : "i"}},
            {region: {$regex: escapedSearchTerm, $options : "i"}},
        ]
    }
    const [loginHistory, total]= await Promise.all([
        LoginHistory.find(query)
        .sort({loginAt: -1})
        .skip(skip)
        .limit(limit)
        .populate("user", "name")
        .lean(),

        LoginHistory.countDocuments(query),
    ])

    const response ={
        message: loginHistory.length > 0 ? "Login history fetched successfully" : "No login history found",
        success : true,
        pagination : {
            limit,
            totalRecords : total,
            currentPage : page,
            totalPages : Math.ceil(total / limit),
            hasNextPage : skip + loginHistory.length < total,
            hasPrevPage: page>1,
        },
        data : loginHistory
    }
    return res.status(200).json(response);
}

export const saveGoogleLoginHistory = async (req, res) => {
  try {
    const userId = req.user.id; // from JWT middleware
    const { latitude, longitude, device } = req.body;

    let locationData = {};

    // ✅ Reverse geocoding using lat/lng
    if (latitude && longitude) {
      try {
        const response = await axios.get(
          "https://nominatim.openstreetmap.org/reverse",
          {
            params: {
              lat: latitude,
              lon: longitude,
              format: "json",
            },
            headers: {
              "User-Agent": "admin-dashboard (rahul263610@gmail.com)",
            },
          }
        );

        const address = response.data.address;

        locationData = {
          country: address?.country || "",
          region: address?.state || "",
          city:
            address?.city ||
            address?.town ||
            address?.village ||
            "",
        };
      } catch (err) {
        console.log(err)
        console.log("Reverse geocoding failed");
      }
    }

    const existingHistory = await LoginHistory.findOne({ user: userId });

    if (!existingHistory) {
      await LoginHistory.create({
        user: userId,
        latitude,
        longitude,
        device,
        lastLogin: new Date(),
        loginCount: 1,
        ...locationData,
      });
    } else {
      existingHistory.latitude = latitude;
      existingHistory.longitude = longitude;
      existingHistory.device = device;
      existingHistory.lastLogin = new Date();
      existingHistory.loginCount += 1;
      existingHistory.country = locationData.country;
      existingHistory.region = locationData.region;
      existingHistory.city = locationData.city;

      await existingHistory.save();
    }

    return res.status(200).json({
      success: true,
      message: "Login history updated",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server Error" });
  }
};
