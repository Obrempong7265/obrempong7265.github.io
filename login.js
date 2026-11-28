// ==========================================
// VIDEO CITY - PI LOGIN
// ==========================================

document.addEventListener("DOMContentLoaded", function () { 

const loginBtn =
    document.getElementById("loginBtn");

const piUser =
    document.getElementById("piUser");

const profileUsername =
    document.getElementById("profileUsername");

const profileStatus =
    document.getElementById("profileStatus");


// ==========================================
// CHECK LOGIN BUTTON
// ==========================================

if (!loginBtn) {

    console.error(
        "Video City: Login button not found."
    );

    return;
}


// ==========================================
// CHECK PI SDK
// ==========================================

if (typeof Pi === "undefined") {

    console.error(
        "Video City: Pi SDK was not found."
    );

    return;
}


// ==========================================
// UPDATE PROFILE
// ==========================================

function updateProfile(username) {

    if (profileUsername) {

        profileUsername.textContent =
            "@" + username;

    }

    if (profileStatus) {

        profileStatus.textContent =
            "Connected ✓";

    }

}


// ==========================================
// PI LOGIN
// ==========================================

loginBtn.addEventListener(
    "click",
    async function () {

        loginBtn.disabled = true;

        loginBtn.textContent =
            "Connecting...";


        try {

            const scopes = [
    "username",
    "payments",
    "wallet_address"
];

            function onIncompletePaymentFound(
                payment
            ) {

                console.log(
                    "Incomplete payment found:",
                    payment
                );

            }


            const auth =
                await Pi.authenticate(
                    scopes,
                    onIncompletePaymentFound
                );
            
            // ==========================================
// SAVE PI ACCESS TOKEN
// ==========================================

if (auth.accessToken) {

    sessionStorage.setItem(
        "videoCityPiAccessToken",
        auth.accessToken
    );

}
            


            console.log(
                "Pi authentication successful:",
                auth
            );


            if (
                !auth ||
                !auth.user ||
                !auth.user.username
            ) {

                throw new Error(
                    "Pi authentication returned no username."
                );

            }


            
            const username =
                auth.user.username;
            
            // SAVE PI WALLET ADDRESS
            const walletAddress =
                auth.user.wallet_address;

            if (walletAddress) {
                sessionStorage.setItem(
                    "videoCityWalletAddress",
                    walletAddress
                );
            } else {
                sessionStorage.removeItem(
                    "videoCityWalletAddress"
                );
            }



            // ==================================
            // SAVE PI USER INFORMATION
            // ==================================

            sessionStorage.setItem(
                "videoCityUsername",
                username
            );


            if (auth.user.uid) {

                sessionStorage.setItem(
                    "videoCityPiUID",
                    auth.user.uid
                );

            }
    // ==========================================
// UPDATE NOTIFICATION BADGE AFTER LOGIN
// ==========================================

if (
    typeof window.updateNotificationBadge ===
    "function"
) {

    await window.updateNotificationBadge();

}


            // ==================================
            // UPDATE HEADER
            // ==================================

            if (piUser) {

                piUser.textContent =
                    "@" + username;

            }


            // ==================================
            // UPDATE PROFILE
            // ==================================

            updateProfile(
                username
            );


            // ==================================
            // UPDATE LOGIN BUTTON
            // ==================================

            loginBtn.textContent =
                "Connected ✓";
            // ==========================================
// REFRESH LIKE STATES AFTER LOGIN
// ==========================================

document
    .querySelectorAll(".video-card")
    .forEach(function (card) {

        if (
            typeof card._refreshLikeState ===
            "function"
        ) {

            card._refreshLikeState();

        }

    });

            loginBtn.disabled =
                false;
            // await loadCreatorSubscriptionStatus();
            loginBtn.style.background =
                "#22c55e";
setTimeout(
    function () {
        markActiveSubscriptionCard();
    },
    1000
);
            

            console.log(
                "Video City: Pi Username:",
                username
            );


            console.log(
                "Video City: Pi UID:",
                auth.user.uid || "Not provided"
            );


        } catch (error) {

            console.error(
                "Video City: Pi Login Error:",
                error
            );


            loginBtn.disabled =
                false;

            loginBtn.textContent =
                "Login with Pi";


            if (profileStatus) {

                profileStatus.textContent =
                    "Not connected";

            }


            alert(
                "Pi Login could not be completed.\n\n" +
                "Please make sure Video City is open " +
                "inside Pi Browser and try again."
            );

        }

    }
);


// ==========================================
// RESTORE PREVIOUS LOGIN
// ==========================================

const savedUsername =
    sessionStorage.getItem(
        "videoCityUsername"
    );


if (savedUsername) {

    if (piUser) {

        piUser.textContent =
            "@" + savedUsername;

    }


    updateProfile(
        savedUsername
    );


    loginBtn.textContent =
        "Connected ✓";


    loginBtn.disabled =
        false;


    loginBtn.style.background =
        "#22c55e";
    
setTimeout(
    function () {

        markActiveSubscriptionCard();

    },
    1000
);


}


console.log(
    "Video City: Login module ready."
);

});

/* VIDEO CITY — CONNECT PI WALLET */

const connectWalletBtn = document.getElementById("connectWalletBtn");
const walletStatus = document.getElementById("walletStatus");

if (connectWalletBtn && walletStatus) {
    connectWalletBtn.addEventListener("click", async function () {

        if (typeof Pi === "undefined") {
            walletStatus.textContent = "Pi SDK not found.";
            return;
        }

        connectWalletBtn.disabled = true;
        connectWalletBtn.textContent = "Checking wallet...";

        try {
            function onIncompletePaymentFound(payment) {
                console.log("Incomplete payment:", payment);
            }

            // This is the correct browser way to get wallet address
            const auth = await Pi.authenticate(
                ["username", "payments", "wallet_address"],
                onIncompletePaymentFound
            );
            let walletAddress = auth.user.wallet_address || null;

if (!walletAddress) {
    walletAddress = localStorage.getItem("videoCityWalletAddress") || sessionStorage.getItem("videoCityWalletAddress");
}

if (!walletAddress) {
    // Show pretty popup instead of prompt()
    document.getElementById("walletModal").style.display = "flex";
} else {
    localStorage.setItem("videoCityWalletAddress", walletAddress);
    sessionStorage.setItem("videoCityWalletAddress", walletAddress);
}

// Add these 2 functions at the bottom of login.js
function submitWalletModal() {
    const val = document.getElementById("walletInput").value.trim();
    if (!val.startsWith("G")) { alert("That doesn't look like a Pi address. It must start with G"); return; }
    localStorage.setItem("videoCityWalletAddress", val);
    sessionStorage.setItem("videoCityWalletAddress", val);
    document.getElementById("walletModal").style.display = "none";
    alert("Wallet saved:\n" + val);
    window.location.reload();
}
function closeWalletModal() {
    document.getElementById("walletModal").style.display = "none";
}
            const address = auth.user.wallet_address;

            if (!address) {
                walletStatus.textContent = "No wallet address returned. Is your wallet migrated?";
                connectWalletBtn.textContent = "🔗 Connect Wallet";
                return;
            }

            sessionStorage.setItem("videoCityWalletAddress", address);

            const shortAddress = address.slice(0, 6) + "…" + address.slice(-4);
            walletStatus.textContent = "🟢 Connected: " + shortAddress;
            connectWalletBtn.textContent = "✓ Wallet Connected";

        } catch (error) {
            walletStatus.textContent = "Wallet lookup failed: " + (error.message || error);
            connectWalletBtn.textContent = "🔗 Connect Wallet";
        } finally {
            connectWalletBtn.disabled = false;
        }
    });
                                      }
