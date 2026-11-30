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

/* VIDEO CITY — CONNECT PI WALLET
   Only show green when Pi authentication returns a wallet address. */
document.addEventListener("DOMContentLoaded", function () {
    const connectWalletBtn = document.getElementById("connectWalletBtn");
    const walletStatus = document.getElementById("walletStatus");

    if (!connectWalletBtn || !walletStatus) return;

    function showDisconnected(message) {
        walletStatus.textContent = "🔴 " + (message || "Not Connected");
        walletStatus.style.color = "#ff4d4f";
        connectWalletBtn.textContent = "🔗 Connect Wallet";
    }

    connectWalletBtn.addEventListener("click", async function () {
        if (typeof Pi === "undefined") {
            showDisconnected("Pi SDK not found.");
            return;
        }

        connectWalletBtn.disabled = true;
        connectWalletBtn.textContent = "Checking wallet...";

        try {
            const auth = await Pi.authenticate(
                ["username", "payments", "wallet_address"],
                function (payment) {
                    console.log("Incomplete payment:", payment);
                }
            );

            const address = auth && auth.user && auth.user.wallet_address;
            if (!address) {
                showDisconnected("No wallet address returned. Try again in Pi Browser.");
                const modal = document.getElementById("walletModal");
                if (modal) modal.style.display = "flex";
                return;
            }

            localStorage.setItem("videoCityWalletAddress", address);
            sessionStorage.setItem("videoCityWalletAddress", address);

            const shortAddress = address.slice(0, 6) + "…" + address.slice(-4);
            walletStatus.textContent = "🟢 Connected: " + shortAddress;
            walletStatus.style.color = "#22c55e";
            connectWalletBtn.textContent = "✓ Wallet Connected";
        } catch (error) {
            console.error("Video City wallet connection error:", error);
            showDisconnected("Wallet connection failed. Please try again.");
        } finally {
            connectWalletBtn.disabled = false;
        }
    });
});
