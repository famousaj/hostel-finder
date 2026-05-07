from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routes import bookmarks, hostel,bookings, bks


'''
Auhtor: RedLucent
signature:RL.Thread
Year: 2026
'''
print("")
print("====<> REDLUCENT.Thread </>====")
print("       Auhtor: RedLucent")
print("       signature:RL.Thread")
print("       Year: 2026")
print("====<> REDLUCENT.Thread </>====")
print("")

rl = FastAPI()

rl.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


rl.include_router(hostel.router)
rl.include_router(bookmarks.router)
rl.include_router(bookings.router)
rl.include_router(bks.router)