#import <Foundation/Foundation.h>
#import <React/RCTBridgeModule.h>

@interface PaiVateCarPlay : NSObject <RCTBridgeModule>
@end

@implementation PaiVateCarPlay

RCT_EXPORT_MODULE(PaiVateCarPlay)

+ (BOOL)requiresMainQueueSetup {
  return NO;
}

RCT_EXPORT_METHOD(syncData:(NSString *)jsonPayload) {
  if (jsonPayload == nil) {
    return;
  }
  NSUserDefaults *defaults = [NSUserDefaults standardUserDefaults];
  [defaults setObject:jsonPayload forKey:@"paivate.carplay.sync.v1"];
  dispatch_async(dispatch_get_main_queue(), ^{
    [[NSNotificationCenter defaultCenter]
        postNotificationName:@"PaiVateCarPlayDataDidUpdate"
                      object:nil];
  });
}

@end
